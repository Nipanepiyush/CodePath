import mongoose from 'mongoose';

const learningActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      enum: ['quiz_completed', 'coding_problem_solved', 'coding_exercise_completed'],
      required: true,
    },
    activityId: {
      type: String,
      required: true,
      trim: true,
    },
    completionStatus: {
      type: String,
      enum: ['completed'],
      default: 'completed',
    },
    localDate: {
      type: String,
      required: true, // YYYY-MM-DD in student's configured timezone
    },
    idempotencyKey: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

learningActivitySchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
learningActivitySchema.index({ userId: 1, localDate: 1 });

export default mongoose.model('LearningActivity', learningActivitySchema);
