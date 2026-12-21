import cron from 'node-cron';
import User from '../models/User.js';
import Progress from '../models/Progress.js';
import QuizResult from '../models/QuizResult.js';
import { createAndDeliverNotification } from './notificationService.js';

export function getLocalDateAndTime(timezone = 'UTC', now = new Date()) {
  let tz = timezone || 'UTC';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(now);
  } catch {
    tz = 'UTC';
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    localDate: `${map.year}-${map.month}-${map.day}`,
    localTime: `${hour}:${map.minute}`,
    timezone: tz,
  };
}

export async function processDailyReminders(now = new Date()) {
  const candidates = await User.find({
    'notificationPreferences.dailyReminderEnabled': true,
  });

  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  for (const user of candidates) {
    // Avoid repeatedly notifying dormant/inactive accounts (>14 days inactive)
    if (user.lastActiveDate && new Date(user.lastActiveDate) < fourteenDaysAgo) {
      continue;
    }

    const prefs = user.notificationPreferences || {};
    const { localDate, localTime } = getLocalDateAndTime(prefs.timezone, now);

    if (localTime !== (prefs.reminderTime || '19:00')) {
      continue;
    }

    if (prefs.lastReminderLocalDate === localDate) {
      continue;
    }

    // Check if student already completed a lesson or quiz today
    const recentProgress = await Progress.find({ user: user._id }).sort({ completedAt: -1 }).limit(5);
    const recentQuizzes = await QuizResult.find({ user: user._id }).sort({ createdAt: -1 }).limit(5);

    const completedToday =
      recentProgress.some(
        (p) => getLocalDateAndTime(prefs.timezone, new Date(p.completedAt || p.createdAt)).localDate === localDate
      ) ||
      recentQuizzes.some(
        (q) => getLocalDateAndTime(prefs.timezone, new Date(q.createdAt)).localDate === localDate
      );

    if (completedToday) {
      // Mark as checked for today so we don't re-evaluate
      await User.updateOne(
        { _id: user._id },
        { $set: { 'notificationPreferences.lastReminderLocalDate': localDate } }
      );
      continue;
    }

    // Atomically claim today's reminder slot before sending
    const updated = await User.findOneAndUpdate(
      {
        _id: user._id,
        'notificationPreferences.lastReminderLocalDate': { $ne: localDate },
      },
      { $set: { 'notificationPreferences.lastReminderLocalDate': localDate } }
    );

    if (!updated) continue;

    const firstName = (user.name || 'Student').trim().split(' ')[0];
    await createAndDeliverNotification({
      userId: user._id,
      title: 'Daily Learning Reminder',
      message: `Hey ${firstName}! Your learning journey is waiting for you today. Complete one lesson to keep your streak alive!`,
      type: 'daily_reminder',
      actionUrl: '/dashboard',
    });
  }
}

export function startReminderScheduler() {
  const task = cron.schedule('* * * * *', () => {
    processDailyReminders().catch((err) => {
      console.error('Reminder scheduler error:', err.message);
    });
  });
  console.log('Daily learning reminder scheduler started.');
  return task;
}
