import User from '../models/User.js';
import LearningActivity from '../models/LearningActivity.js';

const QUALIFYING_TYPES = new Set([
  'quiz_completed',
  'coding_problem_solved',
  'coding_exercise_completed',
]);

export function getStudentLocalDate(timezone = 'UTC', now = new Date()) {
  let tz = timezone || 'UTC';
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now);
  } catch {
    tz = 'UTC';
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function getPreviousLocalDate(localDateStr) {
  const [y, m, d] = localDateStr.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 1, d) - 24 * 60 * 60 * 1000);
  const py = prev.getUTCFullYear();
  const pm = String(prev.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(prev.getUTCDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

export function getEffectiveStreakState(user, now = new Date()) {
  const tz = user?.notificationPreferences?.timezone || 'UTC';
  const todayLocal = getStudentLocalDate(tz, now);
  const yesterdayLocal = getPreviousLocalDate(todayLocal);
  const lastDate = user?.lastLearningDate || '';

  const completedToday = lastDate === todayLocal;
  const isActive = completedToday || lastDate === yesterdayLocal;
  const currentStreak = isActive ? user?.streak || 0 : 0;
  const longestStreak = Math.max(user?.longestStreak || 0, currentStreak);

  return {
    currentStreak,
    longestStreak,
    completedToday,
    todayLocal,
  };
}

/**
 * Records a genuine, completed learning activity and updates the student's streak
 * using timezone-aware calendar dates and atomic conditional DB updates.
 */
export async function recordLearningActivity(userId, activityType, activityId, options = {}) {
  if (!QUALIFYING_TYPES.has(activityType)) {
    return { recorded: false, reason: 'non_qualifying_activity' };
  }
  if (!userId || !activityId) {
    throw new Error('userId and activityId are required to record a learning activity.');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found.');
  }

  const now = options.now instanceof Date ? options.now : new Date();
  const tz = user.notificationPreferences?.timezone || 'UTC';
  const localDate = getStudentLocalDate(tz, now);
  const prevLocalDate = getPreviousLocalDate(localDate);
  const idempotencyKey = options.idempotencyKey || `${activityType}:${String(activityId)}`;

  // 1. Insert activity idempotently (unique index on { userId, idempotencyKey })
  try {
    await LearningActivity.create({
      userId: user._id,
      activityType,
      activityId: String(activityId),
      completionStatus: 'completed',
      localDate,
      idempotencyKey,
    });
  } catch (err) {
    if (err.code === 11000) {
      const state = getEffectiveStreakState(user, now);
      return {
        recorded: false,
        duplicate: true,
        ...state,
      };
    }
    throw err;
  }

  // 2. Atomically update streak only once per local calendar day
  let updatedUser = null;

  // Case A: Consecutive day (lastLearningDate === yesterdayLocal)
  updatedUser = await User.findOneAndUpdate(
    { _id: user._id, lastLearningDate: prevLocalDate },
    {
      $inc: { streak: 1 },
      $set: {
        lastLearningDate: localDate,
        lastActiveDate: now,
        lastLearningActivityAt: now,
        'notificationPreferences.streakInactivityEmailSentAt': null,
      },
    },
    { new: true }
  );

  // Case B: First-ever qualifying activity or missed one or more days (lastLearningDate !== todayLocal)
  if (!updatedUser) {
    updatedUser = await User.findOneAndUpdate(
      { _id: user._id, lastLearningDate: { $ne: localDate } },
      {
        $set: {
          streak: 1,
          lastLearningDate: localDate,
          lastActiveDate: now,
          lastLearningActivityAt: now,
          'notificationPreferences.streakInactivityEmailSentAt': null,
        },
      },
      { new: true }
    );
  }

  // Case C: Already completed another qualifying activity earlier today -> preserve streak
  if (!updatedUser) {
    updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          lastActiveDate: now,
          lastLearningActivityAt: now,
          'notificationPreferences.streakInactivityEmailSentAt': null,
        },
      },
      { new: true }
    );
  }

  // Ensure longestStreak never decreases
  if (updatedUser && (updatedUser.streak || 0) > (updatedUser.longestStreak || 0)) {
    updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $max: { longestStreak: updatedUser.streak } },
      { new: true }
    );
  }

  return {
    recorded: true,
    duplicate: false,
    currentStreak: updatedUser?.streak || 0,
    longestStreak: updatedUser?.longestStreak || 0,
    completedToday: true,
    localDate,
  };
}
