import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import Progress from '../models/Progress.js';
import { createAndDeliverNotification } from '../services/notificationService.js';

async function findCourseByIdOrSlug(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Course.findById(idOrSlug);
    if (byId) return byId;
  }
  return Course.findOne({ slug: idOrSlug });
}

export async function getCourses(_req, res, next) {
  try {
    const courses = await Course.find().sort({ createdAt: 1 });
    const lessonCounts = await Lesson.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(lessonCounts.map((item) => [String(item._id), item.count]));

    const data = courses.map((c) => ({
      ...c.toObject(),
      lessonCount: countMap.get(String(c._id)) || 0,
    }));

    res.json({ courses: data });
  } catch (err) {
    next(err);
  }
}

export async function getCourseById(req, res, next) {
  try {
    const course = await findCourseByIdOrSlug(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
    res.json({ course, lessons });
  } catch (err) {
    next(err);
  }
}

export async function enrollInCourse(req, res, next) {
  try {
    const course = await findCourseByIdOrSlug(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const existing = await Enrollment.findOne({ user: req.user._id, course: course._id });
    if (existing) {
      return res.status(409).json({ message: 'You are already enrolled in this course.' });
    }

    const enrollment = await Enrollment.create({ user: req.user._id, course: course._id });

    if (!req.user.enrolledCourses.some((id) => String(id) === String(course._id))) {
      req.user.enrolledCourses.push(course._id);
      await req.user.save();
    }

    if (req.user.notificationPreferences?.courseUpdateNotifications !== false) {
      const firstName = (req.user.name || 'Student').trim().split(' ')[0];
      await createAndDeliverNotification({
        userId: req.user._id,
        title: `Enrolled in ${course.title}`,
        message: `Hey ${firstName}! Your ${course.title} roadmap is ready. Start your first lesson today!`,
        type: 'course_update',
        actionUrl: `/courses/${course.slug || course._id}`,
      });
    }

    res.status(201).json({ message: `Enrolled in ${course.title}`, enrollment, course });
  } catch (err) {
    next(err);
  }
}

export async function getEnrolledCourses(req, res, next) {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id }).populate('course');
    const progressDocs = await Progress.find({ user: req.user._id });
    const completedSet = new Set(progressDocs.map((p) => String(p.lesson)));

    const enrolled = [];
    for (const en of enrollments) {
      if (!en.course) continue;
      const lessons = await Lesson.find({ course: en.course._id }).sort({ order: 1 });
      const completedCount = lessons.filter((l) => completedSet.has(String(l._id))).length;
      const totalLessons = lessons.length;
      const completionPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

      enrolled.push({
        enrollmentId: en._id,
        enrolledAt: en.enrolledAt,
        course: en.course,
        totalLessons,
        completedLessons: completedCount,
        completionPercentage,
      });
    }

    res.json({ enrolledCourses: enrolled });
  } catch (err) {
    next(err);
  }
}
