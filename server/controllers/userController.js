import Enrollment from '../models/Enrollment.js';
import Progress from '../models/Progress.js';
import QuizResult from '../models/QuizResult.js';
import { uploadAvatarBuffer, deleteCloudinaryImage } from '../config/cloudinary.js';

export async function getProfile(req, res, next) {
  try {
    const userId = req.user._id;
    const [enrolledCount, completedLessonsCount, quizResults] = await Promise.all([
      Enrollment.countDocuments({ user: userId }),
      Progress.countDocuments({ user: userId }),
      QuizResult.find({ user: userId }),
    ]);

    const averageQuizScore =
      quizResults.length > 0
        ? Math.round(quizResults.reduce((sum, r) => sum + r.score, 0) / quizResults.length)
        : 0;

    res.json({
      user: req.user.toJSON(),
      stats: {
        enrolledCourses: enrolledCount,
        completedLessons: completedLessonsCount,
        learningStreak: req.user.streak || 0,
        averageQuizScore,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    if (typeof req.body.name === 'string' && req.body.name.trim().length >= 2) {
      req.user.name = req.body.name.trim();
    }
    if (['Beginner', 'Intermediate', 'Advanced'].includes(req.body.skillLevel)) {
      req.user.skillLevel = req.body.skillLevel;
    }
    if (typeof req.body.goal === 'string') {
      req.user.goal = req.body.goal.trim().slice(0, 200);
    }

    if (req.body.notificationPreferences && typeof req.body.notificationPreferences === 'object') {
      const p = req.body.notificationPreferences;
      const current = req.user.notificationPreferences || {};
      req.user.notificationPreferences = {
        dailyReminderEnabled:
          typeof p.dailyReminderEnabled === 'boolean' ? p.dailyReminderEnabled : current.dailyReminderEnabled,
        reminderTime:
          typeof p.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(p.reminderTime)
            ? p.reminderTime
            : current.reminderTime || '19:00',
        timezone:
          typeof p.timezone === 'string' && p.timezone.trim()
            ? p.timezone.trim()
            : current.timezone || 'UTC',
        browserPushEnabled:
          typeof p.browserPushEnabled === 'boolean' ? p.browserPushEnabled : current.browserPushEnabled,
        achievementNotifications:
          typeof p.achievementNotifications === 'boolean'
            ? p.achievementNotifications
            : current.achievementNotifications,
        courseUpdateNotifications:
          typeof p.courseUpdateNotifications === 'boolean'
            ? p.courseUpdateNotifications
            : current.courseUpdateNotifications,
        emailStreakReminders:
          typeof p.emailStreakReminders === 'boolean'
            ? p.emailStreakReminders
            : current.emailStreakReminders,
        lastReminderLocalDate: current.lastReminderLocalDate || '',
        streakInactivityEmailSentAt: current.streakInactivityEmailSentAt || null,
      };
    }

    await req.user.save();
    res.json({ user: req.user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }

    const oldPublicId = req.user.avatarPublicId;
    const { url, publicId } = await uploadAvatarBuffer(req.file.buffer, req.user._id);

    req.user.avatar = url;
    req.user.avatarPublicId = publicId;
    await req.user.save();

    if (oldPublicId) {
      deleteCloudinaryImage(oldPublicId).catch((err) => {
        console.warn('Could not delete previous Cloudinary avatar:', err.message);
      });
    }

    res.json({
      message: 'Profile picture updated successfully.',
      avatar: url,
      user: req.user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function removeAvatar(req, res, next) {
  try {
    const oldPublicId = req.user.avatarPublicId;
    req.user.avatar = '';
    req.user.avatarPublicId = '';
    await req.user.save();

    if (oldPublicId) {
      deleteCloudinaryImage(oldPublicId).catch((err) => {
        console.warn('Could not delete Cloudinary avatar:', err.message);
      });
    }

    res.json({
      message: 'Profile picture removed.',
      user: req.user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}
