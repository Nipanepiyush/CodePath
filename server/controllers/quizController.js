import Quiz from '../models/Quiz.js';
import QuizResult from '../models/QuizResult.js';
import { generateQuizWithAI, isAiConfigured } from '../services/aiService.js';
import {
  getUserQuestionHistory,
  loadCuratedPool,
  selectCuratedQuestions,
} from '../services/curatedQuizService.js';
import { createAndDeliverNotification } from '../services/notificationService.js';
import { recordLearningActivity } from '../services/streakService.js';

function sanitizeQuizForClient(quizDoc) {
  return {
    _id: quizDoc._id,
    language: quizDoc.language,
    topic: quizDoc.topic,
    difficulty: quizDoc.difficulty,
    createdAt: quizDoc.createdAt,
    questions: quizDoc.questions.map((q, index) => ({
      index,
      type: q.type,
      question: q.question,
      options: q.options,
    })),
  };
}

export async function generateQuiz(req, res, next) {
  try {
    const {
      language = 'Java',
      topic = 'General',
      difficulty = 'Beginner',
      count = 5,
      questionType = 'Mixed',
      mode = 'ai',
    } = req.body;

    const numQuestions = Math.min(Math.max(Number(count) || 5, 1), 15);
    const { attemptedSet, solvedSet } = await getUserQuestionHistory(req.user._id);
    let questions;
    let meta = null;

    if (mode === 'bank') {
      const pool = await loadCuratedPool(language);
      const selection = selectCuratedQuestions({
        pool,
        attemptedSet,
        solvedSet,
        language,
        topic,
        difficulty,
        questionType,
        count: numQuestions,
      });

      if (selection.questions.length === 0) {
        return res.status(404).json({
          message: `No curated questions are available for ${language}.`,
        });
      }

      questions = selection.questions;
      meta = selection.meta;
    } else {
      if (!isAiConfigured()) {
        return res.status(503).json({
          message: 'AI quiz provider is not configured on the server. Set AI_API_KEY and AI_MODEL in server/.env, or select Curated Bank mode.',
          aiConfigured: false,
        });
      }
      questions = await generateQuizWithAI({
        language,
        topic,
        difficulty,
        count: numQuestions,
        questionType,
        excludeQuestions: Array.from(attemptedSet),
      });
      meta = {
        requestedCount: numQuestions,
        returnedCount: questions.length,
        notice:
          questions.length < numQuestions
            ? `AI generated ${questions.length} unique validated question(s).`
            : '',
      };
    }

    const quiz = await Quiz.create({
      user: req.user._id,
      language,
      topic,
      difficulty,
      questions,
    });

    res.status(201).json({ quiz: sanitizeQuizForClient(quiz), meta });
  } catch (err) {
    next(err);
  }
}

export async function getQuizzes(req, res, next) {
  try {
    const quizzes = await Quiz.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ quizzes: quizzes.map(sanitizeQuizForClient) });
  } catch (err) {
    next(err);
  }
}

export async function getQuizById(req, res, next) {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    res.json({ quiz: sanitizeQuizForClient(quiz) });
  } catch (err) {
    next(err);
  }
}

export async function submitQuiz(req, res, next) {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const submitted = Array.isArray(req.body.answers) ? req.body.answers : [];
    let correctAnswers = 0;

    const breakdown = quiz.questions.map((q, idx) => {
      const rawAns = submitted[idx];
      const userAnswer = Number.isInteger(rawAns) ? rawAns : -1;
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correctAnswers += 1;

      return {
        index: idx,
        type: q.type,
        question: q.question,
        options: q.options,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = quiz.questions.length;
    const incorrectAnswers = totalQuestions - correctAnswers;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const result = await QuizResult.create({
      user: req.user._id,
      quiz: quiz._id,
      language: quiz.language,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      score,
      answersSubmitted: breakdown.map((b) => b.userAnswer),
    });

    const streakInfo = await recordLearningActivity(req.user._id, 'quiz_completed', quiz._id);

    if (req.user.notificationPreferences?.achievementNotifications !== false) {
      const totalQuizzes = await QuizResult.countDocuments({ user: req.user._id });
      const firstName = (req.user.name || 'Student').trim().split(' ')[0];
      const msg =
        totalQuizzes === 1
          ? `Congratulations ${firstName}! You completed your first programming quiz with ${score}%.`
          : `Nice work ${firstName}! You scored ${score}% on ${quiz.language} (${quiz.topic}).`;
      await createAndDeliverNotification({
        userId: req.user._id,
        title: 'Quiz Completed',
        message: msg,
        type: 'achievement',
        actionUrl: '/analytics',
      });
    }

    res.status(201).json({
      result: {
        ...result.toObject(),
        breakdown,
      },
      streak: streakInfo,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyQuizResults(req, res, next) {
  try {
    const results = await QuizResult.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ results });
  } catch (err) {
    next(err);
  }
}
