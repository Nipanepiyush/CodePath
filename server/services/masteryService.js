import Topic from '../models/Topic.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import QuestionAttempt from '../models/QuestionAttempt.js';
import TopicMastery from '../models/TopicMastery.js';
import { MASTERY_THRESHOLDS } from '../config/masteryConfig.js';

export async function recalculateTopicMastery(userId, topicId) {
  const topic = await Topic.findById(topicId);
  if (!topic) return null;

  const [lessons, attempts] = await Promise.all([
    Lesson.find({ topic: topic._id }),
    QuestionAttempt.find({ user: userId, topic: topic._id }),
  ]);

  const lessonIds = lessons.map((l) => l._id);
  const completedLessons = lessonIds.length
    ? await Progress.countDocuments({ user: userId, lesson: { $in: lessonIds } })
    : 0;

  const questionsAttempted = attempts.length;
  const correctAnswers = attempts.filter((a) => a.isCorrect).length;
  const accuracy =
    questionsAttempted > 0 ? Math.round((correctAnswers / questionsAttempted) * 100) : 0;

  const lessonRatio = lessons.length > 0 ? completedLessons / lessons.length : 1;
  const masteryScore = Math.round(lessonRatio * 40 + (accuracy / 100) * 60);

  const meetsLessons = !MASTERY_THRESHOLDS.requireLessonCompletion || completedLessons >= lessons.length;
  const meetsAccuracy =
    questionsAttempted >= MASTERY_THRESHOLDS.minQuestionsAttempted &&
    accuracy >= MASTERY_THRESHOLDS.minAccuracyPercent;
  const isMastered = meetsLessons && meetsAccuracy;

  const mastery = await TopicMastery.findOneAndUpdate(
    { user: userId, topic: topic._id },
    {
      user: userId,
      course: topic.course,
      topic: topic._id,
      lessonsCompleted: completedLessons,
      totalLessons: lessons.length,
      questionsAttempted,
      correctAnswers,
      accuracy,
      masteryScore,
      isMastered,
      lastPracticedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  return mastery;
}

export async function getCourseTopicsWithMastery(userId, courseId) {
  const topics = await Topic.find({ course: courseId }).sort({ levelNumber: 1, order: 1 });
  const masteries = await TopicMastery.find({ user: userId, course: courseId });
  const masteryMap = new Map(masteries.map((m) => [String(m.topic), m]));

  const slugToMastered = new Map();
  for (const t of topics) {
    const m = masteryMap.get(String(t._id));
    slugToMastered.set(t.slug, Boolean(m?.isMastered));
  }

  return topics.map((t, index) => {
    const m = masteryMap.get(String(t._id));
    const isUnlocked =
      index === 0 ||
      !t.prerequisiteTopicSlug ||
      Boolean(slugToMastered.get(t.prerequisiteTopicSlug));

    return {
      ...t.toObject(),
      isUnlocked,
      mastery: m
        ? {
            lessonsCompleted: m.lessonsCompleted,
            totalLessons: m.totalLessons,
            questionsAttempted: m.questionsAttempted,
            correctAnswers: m.correctAnswers,
            accuracy: m.accuracy,
            masteryScore: m.masteryScore,
            isMastered: m.isMastered,
          }
        : {
            lessonsCompleted: 0,
            totalLessons: 0,
            questionsAttempted: 0,
            correctAnswers: 0,
            accuracy: 0,
            masteryScore: 0,
            isMastered: false,
          },
    };
  });
}

export async function buildAdaptiveRecommendations(userId) {
  const [masteries, revisionCount] = await Promise.all([
    TopicMastery.find({ user: userId }).populate('topic').populate('course', 'title slug'),
    QuestionAttempt.countDocuments({ user: userId, needsRevision: true }),
  ]);

  const recommendations = [];

  if (revisionCount > 0) {
    recommendations.push({
      type: 'revision',
      title: `Revise ${revisionCount} Incorrect Question${revisionCount > 1 ? 's' : ''}`,
      reason: 'Reviewing past mistakes reinforces weak concepts and boosts accuracy.',
      priority: 1,
      actionUrl: '/revision',
    });
  }

  for (const m of masteries) {
    if (!m.topic) continue;
    if (m.questionsAttempted > 0 && m.accuracy < MASTERY_THRESHOLDS.weakAccuracyThreshold) {
      recommendations.push({
        type: 'weak_topic',
        title: `Strengthen "${m.topic.title}" (${m.accuracy}% accuracy)`,
        reason: `Your accuracy in ${m.topic.title} is below ${MASTERY_THRESHOLDS.weakAccuracyThreshold}%. Practice foundational MCQs and re-read the theory.`,
        priority: 2,
        actionUrl: `/topics/${m.topic.slug}`,
      });
    } else if (
      m.questionsAttempted >= MASTERY_THRESHOLDS.minQuestionsAttempted &&
      m.accuracy >= MASTERY_THRESHOLDS.highAccuracyThreshold
    ) {
      recommendations.push({
        type: 'harder_practice',
        title: `Challenge Yourself in "${m.topic.title}"`,
        reason: `You have ${m.accuracy}% accuracy! Try Advanced/Extreme MCQs and Coding Puzzles.`,
        priority: 3,
        actionUrl: '/coding',
      });
    }
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: 'next_topic',
      title: 'Start Level 1: Ultra Beginner Foundations',
      reason: 'Begin your structured roadmap and answer practice questions to unlock adaptive recommendations.',
      priority: 1,
      actionUrl: '/courses',
    });
  }

  return recommendations.sort((a, b) => a.priority - b.priority).slice(0, 6);
}
