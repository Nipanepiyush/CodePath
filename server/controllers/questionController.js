import crypto from 'crypto';
import mongoose from 'mongoose';
import Question from '../models/Question.js';
import QuestionAttempt from '../models/QuestionAttempt.js';
import Bookmark from '../models/Bookmark.js';
import { recalculateTopicMastery } from '../services/masteryService.js';

export async function getQuestions(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = { validationStatus: 'published' };
    if (req.query.courseId && mongoose.Types.ObjectId.isValid(req.query.courseId)) {
      filter.course = req.query.courseId;
    }
    if (req.query.topicId && mongoose.Types.ObjectId.isValid(req.query.topicId)) {
      filter.topic = req.query.topicId;
    }
    if (req.query.difficultyLevel && req.query.difficultyLevel !== 'All') {
      filter.difficultyLevel = req.query.difficultyLevel;
    }
    if (req.query.questionType && req.query.questionType !== 'All') {
      filter.questionType = req.query.questionType;
    }

    const mode = req.query.mode || 'all';
    if (mode === 'unanswered') {
      const attemptedIds = await QuestionAttempt.distinct('question', { user: req.user._id });
      filter._id = { $nin: attemptedIds };
    } else if (mode === 'incorrect') {
      const incorrectIds = await QuestionAttempt.distinct('question', {
        user: req.user._id,
        needsRevision: true,
      });
      filter._id = { $in: incorrectIds };
    }

    const [questions, totalAvailable, userBookmarks] = await Promise.all([
      Question.find(filter)
        .select('-correctAnswer -explanation')
        .populate('course', 'title slug')
        .populate('topic', 'title slug levelNumber levelName')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Question.countDocuments(filter),
      Bookmark.find({ user: req.user._id }).select('question'),
    ]);

    const bookmarkSet = new Set(userBookmarks.map((b) => String(b.question)));

    res.json({
      questions: questions.map((q) => ({
        ...q.toObject(),
        isBookmarked: bookmarkSet.has(String(q._id)),
      })),
      totalAvailable,
      page,
      totalPages: Math.max(1, Math.ceil(totalAvailable / limit)),
    });
  } catch (err) {
    next(err);
  }
}

export async function attemptQuestion(req, res, next) {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || question.validationStatus !== 'published') {
      return res.status(404).json({ message: 'Question not found.' });
    }

    const selectedAnswer = Number(req.body.selectedAnswer);
    if (!Number.isInteger(selectedAnswer) || selectedAnswer < 0 || selectedAnswer > 3) {
      return res.status(400).json({ message: 'Please select a valid option (0-3).' });
    }

    const isCorrect = selectedAnswer === question.correctAnswer;
    const timeTakenSeconds = Math.max(0, Number(req.body.timeTakenSeconds) || 0);

    // If answered correctly, clear prior needsRevision flags on this question for this user
    if (isCorrect) {
      await QuestionAttempt.updateMany(
        { user: req.user._id, question: question._id, needsRevision: true },
        { needsRevision: false }
      );
    }

    const attempt = await QuestionAttempt.create({
      user: req.user._id,
      question: question._id,
      course: question.course,
      topic: question.topic,
      selectedAnswer,
      isCorrect,
      timeTakenSeconds,
      needsRevision: !isCorrect,
    });

    const mastery = await recalculateTopicMastery(req.user._id, question.topic);

    res.status(201).json({
      attempt,
      isCorrect,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      mastery,
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleBookmark(req, res, next) {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found.' });
    }

    const existing = await Bookmark.findOne({ user: req.user._id, question: question._id });
    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      return res.json({ isBookmarked: false, message: 'Removed from bookmarks.' });
    }

    await Bookmark.create({
      user: req.user._id,
      question: question._id,
      note: typeof req.body.note === 'string' ? req.body.note.slice(0, 300) : '',
    });
    res.status(201).json({ isBookmarked: true, message: 'Question bookmarked.' });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookmarks(req, res, next) {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'question',
        populate: [
          { path: 'course', select: 'title slug' },
          { path: 'topic', select: 'title slug levelName' },
        ],
      })
      .sort({ createdAt: -1 });

    res.json({
      bookmarks: bookmarks.filter((b) => b.question),
    });
  } catch (err) {
    next(err);
  }
}

export async function getIncorrectRevisionQuestions(req, res, next) {
  try {
    const attempts = await QuestionAttempt.find({
      user: req.user._id,
      needsRevision: true,
    })
      .populate({
        path: 'question',
        populate: [
          { path: 'course', select: 'title slug' },
          { path: 'topic', select: 'title slug levelName' },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(50);

    // Deduplicate by question ID
    const seen = new Set();
    const unique = [];
    for (const a of attempts) {
      if (!a.question || seen.has(String(a.question._id))) continue;
      seen.add(String(a.question._id));
      unique.push({
        attemptId: a._id,
        selectedAnswer: a.selectedAnswer,
        attemptedAt: a.createdAt,
        question: a.question,
      });
    }

    res.json({ revisionItems: unique });
  } catch (err) {
    next(err);
  }
}

export async function getMyQuestionStats(req, res, next) {
  try {
    const [totalAttempts, correctAttempts, bookmarkCount, revisionCount] = await Promise.all([
      QuestionAttempt.countDocuments({ user: req.user._id }),
      QuestionAttempt.countDocuments({ user: req.user._id, isCorrect: true }),
      Bookmark.countDocuments({ user: req.user._id }),
      QuestionAttempt.distinct('question', { user: req.user._id, needsRevision: true }).then((ids) => ids.length),
    ]);

    const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

    res.json({
      totalAttempts,
      correctAttempts,
      accuracy,
      bookmarkCount,
      revisionCount,
    });
  } catch (err) {
    next(err);
  }
}

// Content Review Workflow: Create Draft & Validate
export async function createQuestionDraft(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required for content management.' });
    }
    const {
      course,
      topic,
      questionText,
      questionType,
      options,
      correctAnswer,
      explanation,
      difficultyLevel,
      conceptTested,
      tags,
    } = req.body;

    const normalized = `${String(topic)}::${String(questionText).trim().toLowerCase()}`;
    const contentHash = crypto.createHash('sha256').update(normalized).digest('hex');

    const exists = await Question.findOne({ contentHash });
    if (exists) {
      return res.status(409).json({ message: 'Duplicate question detected.' });
    }

    const question = await Question.create({
      questionCode: `CP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      contentHash,
      course,
      topic,
      questionText,
      questionType,
      options,
      correctAnswer,
      explanation,
      difficultyLevel,
      conceptTested,
      tags,
      validationStatus: 'draft',
      sourceMetadata: { source: 'admin_draft', reviewedBy: '' },
    });

    res.status(201).json({ question });
  } catch (err) {
    next(err);
  }
}

export async function validateQuestionDraft(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }
    const status = req.body.validationStatus;
    if (!['draft', 'reviewed', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Invalid validationStatus.' });
    }
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      {
        validationStatus: status,
        'sourceMetadata.reviewedBy': req.user.name,
      },
      { new: true }
    );
    if (!question) {
      return res.status(404).json({ message: 'Question not found.' });
    }
    res.json({ question });
  } catch (err) {
    next(err);
  }
}
