import Enrollment from '../models/Enrollment.js';
import Progress from '../models/Progress.js';
import QuizResult from '../models/QuizResult.js';
import Lesson from '../models/Lesson.js';
import { CodeSubmission } from '../models/CodingProblem.js';
import LearningActivity from '../models/LearningActivity.js';
import { getEffectiveStreakState } from '../services/streakService.js';

export async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;

    const [enrollments, progressDocs, quizResults, submissions] = await Promise.all([
      Enrollment.find({ user: userId }).populate('course').sort({ createdAt: -1 }),
      Progress.find({ user: userId }).populate('lesson', 'title slug chapterTitle').sort({ completedAt: -1 }),
      QuizResult.find({ user: userId }).sort({ createdAt: -1 }),
      CodeSubmission.find({ user: userId }).populate('problem', 'title').sort({ createdAt: -1 }),
    ]);

    const averageQuizScore =
      quizResults.length > 0
        ? Math.round(quizResults.reduce((sum, r) => sum + r.score, 0) / quizResults.length)
        : 0;

    const completedSet = new Set(progressDocs.map((p) => String(p.lesson?._id)));
    const courseProgress = [];
    const recommendedNextLessons = [];

    for (const en of enrollments) {
      if (!en.course) continue;
      const lessons = await Lesson.find({ course: en.course._id }).sort({ order: 1 });
      const doneCount = lessons.filter((l) => completedSet.has(String(l._id))).length;
      const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;

      courseProgress.push({
        courseId: en.course._id,
        courseSlug: en.course.slug,
        title: en.course.title,
        completedLessons: doneCount,
        totalLessons: lessons.length,
        percentage: pct,
      });

      const nextLesson = lessons.find((l) => !completedSet.has(String(l._id)));
      if (nextLesson) {
        recommendedNextLessons.push({
          lessonId: nextLesson._id,
          slug: nextLesson.slug,
          title: nextLesson.title,
          courseTitle: en.course.title,
          courseSlug: en.course.slug,
        });
      }
    }

    // Build real recent activities from DB records
    const activities = [
      ...enrollments.map((e) => ({
        id: `en-${e._id}`,
        text: `Enrolled in ${e.course?.title || 'Course'}`,
        date: e.createdAt,
        type: 'course',
      })),
      ...progressDocs.map((p) => ({
        id: `pr-${p._id}`,
        text: `Completed "${p.lesson?.title || 'Lesson'}"`,
        date: p.completedAt || p.createdAt,
        type: 'lesson',
      })),
      ...quizResults.map((q) => ({
        id: `qr-${q._id}`,
        text: `Scored ${q.score}% on ${q.language} (${q.topic}) Quiz`,
        date: q.createdAt,
        type: 'quiz',
      })),
      ...submissions.map((s) => ({
        id: `cs-${s._id}`,
        text: `Submitted solution for "${s.problem?.title || 'Problem'}"`,
        date: s.createdAt,
        type: 'code',
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    // Weekly activity (last 7 days from real progress + quiz records)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);

      const dayLessons = progressDocs.filter((p) => {
        const dt = new Date(p.completedAt || p.createdAt);
        return dt >= d && dt < nextD;
      }).length;

      const dayQuizzes = quizResults.filter((q) => {
        const dt = new Date(q.createdAt);
        return dt >= d && dt < nextD;
      }).length;

      weeklyActivity.push({
        day: dayNames[d.getDay()],
        lessons: dayLessons,
        hours: Number((dayLessons * 0.5 + dayQuizzes * 0.25).toFixed(2)),
      });
    }

    // Topic mastery from real quiz results
    const topicStatsMap = new Map();
    for (const q of quizResults) {
      const key = `${q.language} · ${q.topic}`;
      const existing = topicStatsMap.get(key) || { total: 0, count: 0 };
      existing.total += q.score;
      existing.count += 1;
      topicStatsMap.set(key, existing);
    }

    const topicMastery = Array.from(topicStatsMap.entries()).map(([topic, val]) => ({
      topic,
      score: Math.round(val.total / val.count),
    }));

    const strongTopics = topicMastery.filter((t) => t.score >= 75);
    const weakTopics = topicMastery.filter((t) => t.score < 75);

    const streakState = getEffectiveStreakState(req.user);
    const todayActivitiesCount = await LearningActivity.countDocuments({
      userId,
      localDate: streakState.todayLocal,
    });

    res.json({
      studentName: req.user.name,
      coursesEnrolled: enrollments.length,
      lessonsCompleted: progressDocs.length,
      averageQuizScore,
      codingStreak: streakState.currentStreak,
      longestStreak: streakState.longestStreak,
      completedToday: streakState.completedToday,
      todayActivitiesCount,
      learningHours: req.user.learningHours || 0,
      recentActivities: activities,
      weeklyActivity,
      courseProgress,
      recommendedNextLessons: recommendedNextLessons.slice(0, 4),
      quizResults: quizResults.slice(0, 10),
      topicMastery,
      strongTopics,
      weakTopics,
    });
  } catch (err) {
    next(err);
  }
}
