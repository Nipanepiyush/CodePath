import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Topic from '../models/Topic.js';
import Subtopic from '../models/Subtopic.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import TopicMastery from '../models/TopicMastery.js';
import { LEARNING_LEVELS } from '../config/masteryConfig.js';
import {
  getCourseTopicsWithMastery,
  buildAdaptiveRecommendations,
  recalculateTopicMastery,
} from '../services/masteryService.js';

export async function getLearningLevels(req, res, next) {
  try {
    const courseSlug = req.query.courseSlug || 'java';
    const course =
      mongoose.Types.ObjectId.isValid(courseSlug)
        ? await Course.findById(courseSlug)
        : await Course.findOne({ slug: courseSlug });

    if (!course) {
      return res.json({ levels: LEARNING_LEVELS, course: null, topics: [] });
    }

    const topics = await getCourseTopicsWithMastery(req.user._id, course._id);
    res.json({
      levels: LEARNING_LEVELS,
      course,
      topics,
    });
  } catch (err) {
    next(err);
  }
}

export async function getTopicDetails(req, res, next) {
  try {
    const { slug } = req.params;
    const topic = mongoose.Types.ObjectId.isValid(slug)
      ? await Topic.findById(slug).populate('course', 'title slug')
      : await Topic.findOne({ slug }).populate('course', 'title slug');

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    const [subtopics, lessons, availableQuestionsCount, mastery] = await Promise.all([
      Subtopic.find({ topic: topic._id }).sort({ order: 1 }),
      Lesson.find({ topic: topic._id }).sort({ order: 1 }),
      Question.countDocuments({ topic: topic._id, validationStatus: 'published' }),
      recalculateTopicMastery(req.user._id, topic._id),
    ]);

    res.json({
      topic,
      subtopics,
      lessons,
      availableQuestionsCount,
      mastery,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyMasteryOverview(req, res, next) {
  try {
    const masteries = await TopicMastery.find({ user: req.user._id })
      .populate('topic', 'title slug levelNumber levelName')
      .populate('course', 'title slug')
      .sort({ masteryScore: -1 });

    const masteredCount = masteries.filter((m) => m.isMastered).length;
    const totalAttempted = masteries.reduce((sum, m) => sum + m.questionsAttempted, 0);
    const totalCorrect = masteries.reduce((sum, m) => sum + m.correctAnswers, 0);
    const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    res.json({
      masteries,
      summary: {
        topicsTracked: masteries.length,
        masteredCount,
        totalAttempted,
        overallAccuracy,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getRecommendations(req, res, next) {
  try {
    const recommendations = await buildAdaptiveRecommendations(req.user._id);
    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
}
