import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';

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

    req.user.learningHours = Number(((req.user.learningHours || 0) + 0.5).toFixed(1));
    await req.user.save();

    res.status(201).json({
      message: `Completed "${lesson.title}"`,
      progress,
      learningHours: req.user.learningHours,
    });
  } catch (err) {
    next(err);
  }
}
