import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import { createAndDeliverNotification } from '../services/notificationService.js';
import { recalculateTopicMastery } from '../services/masteryService.js';

async function findCourse(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Course.findById(idOrSlug);
    if (byId) return byId;
  }
  return Course.findOne({ slug: idOrSlug });
}

async function findLesson(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Lesson.findById(idOrSlug).populate('course', 'title slug');
    if (byId) return byId;
  }
  return Lesson.findOne({ slug: idOrSlug }).populate('course', 'title slug');
}

export async function getCourseLessons(req, res, next) {
  try {
    const course = await findCourse(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
    res.json({ course, lessons });
  } catch (err) {
    next(err);
  }
}

export async function getLessonById(req, res, next) {
  try {
    const lesson = await findLesson(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }
    res.json({ lesson });
  } catch (err) {
    next(err);
  }
}

export async function completeLesson(req, res, next) {
  try {
    const lesson = await findLesson(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    const existing = await Progress.findOne({ user: req.user._id, lesson: lesson._id });
    if (existing) {
      return res.json({ message: 'Lesson already marked as completed.', progress: existing, alreadyCompleted: true });
    }

    const progress = await Progress.create({
      user: req.user._id,
      course: lesson.course._id,
      lesson: lesson._id,
    });

    if (lesson.topic) {
      await recalculateTopicMastery(req.user._id, lesson.topic);
    }

    req.user.learningHours = Number(((req.user.learningHours || 0) + 0.5).toFixed(1));
    req.user.lastActiveDate = new Date();
    await req.user.save();

    if (req.user.notificationPreferences?.achievementNotifications !== false) {
      const [totalInCourse, completedInCourse] = await Promise.all([
        Lesson.countDocuments({ course: lesson.course._id }),
        Progress.countDocuments({ user: req.user._id, course: lesson.course._id }),
      ]);
      const firstName = (req.user.name || 'Student').trim().split(' ')[0];

      if (totalInCourse > 0 && completedInCourse >= totalInCourse) {
        await createAndDeliverNotification({
          userId: req.user._id,
          title: 'Course Completed!',
          message: `Congratulations ${firstName}! You completed all lessons in ${lesson.course.title}.`,
          type: 'course_completion',
          actionUrl: `/courses/${lesson.course.slug || lesson.course._id}`,
        });
      } else {
        await createAndDeliverNotification({
          userId: req.user._id,
          title: 'Lesson Completed',
          message: `Great job ${firstName}! You finished "${lesson.title}".`,
          type: 'achievement',
          actionUrl: `/lessons/${lesson.slug || lesson._id}`,
        });
      }
    }

    res.status(201).json({
      message: `Completed "${lesson.title}"`,
      progress,
      learningHours: req.user.learningHours,
    });
  } catch (err) {
    next(err);
  }
}
