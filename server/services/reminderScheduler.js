import cron from 'node-cron';
import User from '../models/User.js';
import Progress from '../models/Progress.js';
import QuizResult from '../models/QuizResult.js';
import { createAndDeliverNotification } from './notificationService.js';
import { isEmailConfigured, sendStreakReminderEmail } from './emailService.js';

const FIFTEEN_HOURS_MS = 15 * 60 * 60 * 1000;
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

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

export async function processFifteenHourStreakEmails(now = new Date(), deps = {}) {
  const emailEnabled = deps.isEmailConfigured ? deps.isEmailConfigured() : isEmailConfigured();
  if (!emailEnabled) return { checked: 0, sent: 0 };

  const cutoff15h = new Date(now.getTime() - FIFTEEN_HOURS_MS);
  const cutoff14d = new Date(now.getTime() - FOURTEEN_DAYS_MS);

  const candidates = await User.find({
    'notificationPreferences.emailStreakReminders': { $ne: false },
    'notificationPreferences.streakInactivityEmailSentAt': null,
    $or: [
      { lastLearningActivityAt: { $lte: cutoff15h, $gte: cutoff14d } },
      { lastLearningActivityAt: null, createdAt: { $lte: cutoff15h, $gte: cutoff14d } },
    ],
  });

  const sendMail = deps.sendStreakReminderEmail || sendStreakReminderEmail;
  const notify = deps.createAndDeliverNotification || createAndDeliverNotification;

  let sent = 0;
  for (const user of candidates) {
    // Atomically claim the 15h reminder slot so concurrent runs/restarts don't duplicate emails
    const claimed = await User.findOneAndUpdate(
      {
        _id: user._id,
        'notificationPreferences.streakInactivityEmailSentAt': null,
      },
      { $set: { 'notificationPreferences.streakInactivityEmailSentAt': now } },
      { new: true }
    );
    if (!claimed) continue;

    const firstName = (user.name || 'Student').trim().split(' ')[0];
    try {
      await sendMail({
        to: user.email,
        name: firstName,
        currentStreak: user.streak || 0,
      });

      await notify({
        userId: user._id,
        title: '15-Hour Streak Reminder Sent',
        message: `Hey ${firstName}! It has been 15 hours since your last qualifying activity. Complete a quiz or coding challenge to keep your streak going!`,
        type: 'streak_reminder',
        actionUrl: '/quiz',
      });
      sent += 1;
    } catch (err) {
      // Roll back claim if SMTP failed transiently so it can retry later
      await User.updateOne(
        { _id: user._id },
        { $set: { 'notificationPreferences.streakInactivityEmailSentAt': null } }
      );
      console.error(`Failed 15h streak email for ${user.email}:`, err.message);
    }
  }

  return { checked: candidates.length, sent };
}

export function startReminderScheduler() {
  const task = cron.schedule('* * * * *', () => {
    processDailyReminders().catch((err) => {
      console.error('Reminder scheduler error:', err.message);
    });
    processFifteenHourStreakEmails().catch((err) => {
      console.error('15h streak email scheduler error:', err.message);
    });
  });
  console.log('Daily learning reminder & 15h streak email scheduler started.');
  return task;
}
