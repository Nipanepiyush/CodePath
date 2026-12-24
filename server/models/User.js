import mongoose from 'mongoose';

const pushSubscriptionSchema = new mongoose.Schema(
  {
    endpoint: { type: String, required: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      default: '',
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    avatarPublicId: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    skillLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    goal: {
      type: String,
      default: 'Learn programming step by step',
      maxlength: 200,
    },
    streak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    lastLearningDate: {
      type: String,
      default: '',
    },
    lastLearningActivityAt: {
      type: Date,
      default: null,
    },
    learningHours: {
      type: Number,
      default: 0,
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
    enrolledCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
    notificationPreferences: {
      dailyReminderEnabled: { type: Boolean, default: true },
      reminderTime: { type: String, default: '19:00' }, // HH:mm 24h
      timezone: { type: String, default: 'UTC' },
      browserPushEnabled: { type: Boolean, default: false },
      achievementNotifications: { type: Boolean, default: true },
      courseUpdateNotifications: { type: Boolean, default: true },
      emailStreakReminders: { type: Boolean, default: true },
      lastReminderLocalDate: { type: String, default: '' },
      streakInactivityEmailSentAt: { type: Date, default: null },
    },
    pushSubscriptions: {
      type: [pushSubscriptionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.avatarPublicId;
        delete ret.pushSubscriptions;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('User', userSchema);
