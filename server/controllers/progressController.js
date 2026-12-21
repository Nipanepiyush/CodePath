import Progress from '../models/Progress.js';
import Enrollment from '../models/Enrollment.js';
import Lesson from '../models/Lesson.js';

export async function getMyProgress(req, res, next) {
  try {
    const progressDocs = await Progress.find({ user: req.user._id })
      .populate('lesson', 'title slug chapterTitle')
      .populate('course', 'title slug')
      .sort({ completedAt: -1 });

    const enrollments = await Enrollment.find({ user: req.user._id }).populate('course');
    const completedIds = new Set(progressDocs.map((p) => String(p.lesson?._id)));

    const courseProgress = [];
    for (const en of enrollments) {
      if (!en.course) continue;
      const lessons = await Lesson.find({ course: en.course._id });
      const done = lessons.filter((l) => completedIds.has(String(l._id))).length;
      courseProgress.push({
        courseId: en.course._id,
        courseSlug: en.course.slug,
        title: en.course.title,
        completedLessons: done,
        totalLessons: lessons.length,
        percentage: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
      });
    }

    res.json({
      completedLessonIds: progressDocs.map((p) => p.lesson?._id).filter(Boolean),
      completedLessonSlugs: progressDocs.map((p) => p.lesson?.slug).filter(Boolean),
      progressRecords: progressDocs,
      courseProgress,
    });
  } catch (err) {
    next(err);
  }
}
