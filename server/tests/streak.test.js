import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import User from '../models/User.js';
import LearningActivity from '../models/LearningActivity.js';
import {
  getStudentLocalDate,
  getPreviousLocalDate,
  getEffectiveStreakState,
  recordLearningActivity,
} from '../services/streakService.js';
import { processFifteenHourStreakEmails } from '../services/reminderScheduler.js';

describe('Streak Date & State Calculations', () => {
  it('computes timezone-aware local calendar dates accurately', () => {
    const utcNight = new Date('2026-12-22T20:00:00.000Z');
    assert.equal(getStudentLocalDate('UTC', utcNight), '2026-12-22');
    assert.equal(getStudentLocalDate('Asia/Kolkata', utcNight), '2026-12-23');
    assert.equal(getStudentLocalDate('America/New_York', utcNight), '2026-12-22');
  });

  it('computes previous local date across month/year boundaries', () => {
    assert.equal(getPreviousLocalDate('2026-01-01'), '2025-12-31');
    assert.equal(getPreviousLocalDate('2026-03-01'), '2026-02-28');
  });

  it('returns 0 currentStreak for a new student who only logged in', () => {
    const user = { streak: 0, longestStreak: 0, lastLearningDate: '' };
    const state = getEffectiveStreakState(user, new Date('2026-12-22T12:00:00Z'));
    assert.equal(state.currentStreak, 0);
    assert.equal(state.longestStreak, 0);
    assert.equal(state.completedToday, false);
  });

  it('preserves streak when last activity was yesterday, and resets effective streak after a missed day while keeping longestStreak', () => {
    const now = new Date('2026-12-22T12:00:00Z');
    const yesterdayState = getEffectiveStreakState(
      { streak: 4, longestStreak: 7, lastLearningDate: '2026-12-21' },
      now
    );
    assert.equal(yesterdayState.currentStreak, 4);
    assert.equal(yesterdayState.completedToday, false);
    assert.equal(yesterdayState.longestStreak, 7);

    const missedState = getEffectiveStreakState(
      { streak: 4, longestStreak: 7, lastLearningDate: '2026-12-20' },
      now
    );
    assert.equal(missedState.currentStreak, 0);
    assert.equal(missedState.longestStreak, 7);
  });
});

describe('recordLearningActivity Rules & Idempotency', () => {
  const origFindById = User.findById;
  const origFindOneAndUpdate = User.findOneAndUpdate;
  const origFindByIdAndUpdate = User.findByIdAndUpdate;
  const origCreateActivity = LearningActivity.create;

  let mockUser;
  let activityKeys;

  beforeEach(() => {
    mockUser = {
      _id: 'user-1',
      streak: 0,
      longestStreak: 0,
      lastLearningDate: '',
      lastActiveDate: null,
      notificationPreferences: { timezone: 'UTC' },
    };
    activityKeys = new Set();

    User.findById = async () => ({ ...mockUser });
    User.findOneAndUpdate = async (filter, update) => {
      if (filter.lastLearningDate && filter.lastLearningDate !== mockUser.lastLearningDate) {
        if (typeof filter.lastLearningDate === 'string') return null;
        if (filter.lastLearningDate.$ne && filter.lastLearningDate.$ne === mockUser.lastLearningDate) {
          return null;
        }
      }
      if (update.$inc?.streak) mockUser.streak += update.$inc.streak;
      if (update.$set?.streak !== undefined) mockUser.streak = update.$set.streak;
      if (update.$set?.lastLearningDate !== undefined) mockUser.lastLearningDate = update.$set.lastLearningDate;
      if (update.$set?.lastActiveDate !== undefined) mockUser.lastActiveDate = update.$set.lastActiveDate;
      return { ...mockUser };
    };
    User.findByIdAndUpdate = async (_id, update) => {
      if (update.$set?.lastActiveDate) mockUser.lastActiveDate = update.$set.lastActiveDate;
      if (update.$max?.longestStreak) {
        mockUser.longestStreak = Math.max(mockUser.longestStreak, update.$max.longestStreak);
      }
      return { ...mockUser };
    };
    LearningActivity.create = async (doc) => {
      if (activityKeys.has(doc.idempotencyKey)) {
        const err = new Error('Duplicate key');
        err.code = 11000;
        throw err;
      }
      activityKeys.add(doc.idempotencyKey);
      return doc;
    };
  });

  afterEach(() => {
    User.findById = origFindById;
    User.findOneAndUpdate = origFindOneAndUpdate;
    User.findByIdAndUpdate = origFindByIdAndUpdate;
    LearningActivity.create = origCreateActivity;
  });

  it('rejects non-qualifying activities such as login or lesson view', async () => {
    const res = await recordLearningActivity('user-1', 'login', 'session-1');
    assert.equal(res.recorded, false);
    assert.equal(mockUser.streak, 0);
  });

  it('sets streak to 1 on first quiz, keeps it 1 on same-day coding problem, increments to 2 next day, and resets to 1 after missed day', async () => {
    const day1 = new Date('2026-12-20T10:00:00Z');
    const r1 = await recordLearningActivity('user-1', 'quiz_completed', 'quiz-1', { now: day1 });
    assert.equal(r1.recorded, true);
    assert.equal(r1.currentStreak, 1);
    assert.equal(r1.longestStreak, 1);

    // Same day coding problem -> streak remains 1
    const r1b = await recordLearningActivity('user-1', 'coding_problem_solved', 'prob-1', {
      now: new Date('2026-12-20T15:00:00Z'),
    });
    assert.equal(r1b.recorded, true);
    assert.equal(r1b.currentStreak, 1);

    // Duplicate quiz submission -> ignored
    const dup = await recordLearningActivity('user-1', 'quiz_completed', 'quiz-1', { now: day1 });
    assert.equal(dup.recorded, false);
    assert.equal(dup.duplicate, true);
    assert.equal(dup.currentStreak, 1);

    // Next day -> streak becomes 2
    const day2 = new Date('2026-12-21T10:00:00Z');
    const r2 = await recordLearningActivity('user-1', 'quiz_completed', 'quiz-2', { now: day2 });
    assert.equal(r2.currentStreak, 2);
    assert.equal(r2.longestStreak, 2);

    // Miss day 3 (2026-12-22), active on day 4 (2026-12-23) -> resets to 1, longestStreak stays 2
    const day4 = new Date('2026-12-23T10:00:00Z');
    const r4 = await recordLearningActivity('user-1', 'quiz_completed', 'quiz-3', { now: day4 });
    assert.equal(r4.currentStreak, 1);
    assert.equal(r4.longestStreak, 2);
  });
});

describe('15-Hour Streak Inactivity Email Notification', () => {
  const origFind = User.find;
  const origFindOneAndUpdate = User.findOneAndUpdate;

  afterEach(() => {
    User.find = origFind;
    User.findOneAndUpdate = origFindOneAndUpdate;
  });

  it('sends email and in-app notification once after 15+ hours of streak inactivity and skips duplicates', async () => {
    const now = new Date('2026-12-24T12:00:00Z');
    const inactiveUser = {
      _id: 'u-15h',
      name: 'Piyush Nipane',
      email: 'piyush@example.com',
      streak: 3,
      lastLearningActivityAt: new Date(now.getTime() - 16 * 60 * 60 * 1000),
      notificationPreferences: { emailStreakReminders: true, streakInactivityEmailSentAt: null },
    };

    User.find = async () => (inactiveUser.notificationPreferences.streakInactivityEmailSentAt ? [] : [inactiveUser]);
    User.findOneAndUpdate = async (filter, update) => {
      if (filter['notificationPreferences.streakInactivityEmailSentAt'] === null) {
        if (inactiveUser.notificationPreferences.streakInactivityEmailSentAt !== null) return null;
        inactiveUser.notificationPreferences.streakInactivityEmailSentAt =
          update.$set['notificationPreferences.streakInactivityEmailSentAt'];
        return inactiveUser;
      }
      return null;
    };

    const emails = [];
    const notifs = [];

    const firstRun = await processFifteenHourStreakEmails(now, {
      isEmailConfigured: () => true,
      sendStreakReminderEmail: async (payload) => emails.push(payload),
      createAndDeliverNotification: async (payload) => notifs.push(payload),
    });

    assert.equal(firstRun.sent, 1);
    assert.equal(emails.length, 1);
    assert.equal(emails[0].to, 'piyush@example.com');
    assert.equal(emails[0].currentStreak, 3);
    assert.equal(notifs.length, 1);

    // Second run must not send duplicate email
    const secondRun = await processFifteenHourStreakEmails(now, {
      isEmailConfigured: () => true,
      sendStreakReminderEmail: async (payload) => emails.push(payload),
      createAndDeliverNotification: async (payload) => notifs.push(payload),
    });

    assert.equal(secondRun.sent, 0);
    assert.equal(emails.length, 1);
  });
});
