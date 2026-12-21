import mongoose from 'mongoose';

const questionAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    selectedAnswer: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
    timeTakenSeconds: { type: Number, default: 0 },
    needsRevision: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

questionAttemptSchema.index({ user: 1, question: 1, createdAt: -1 });
questionAttemptSchema.index({ user: 1, needsRevision: 1 });

export default mongoose.model('QuestionAttempt', questionAttemptSchema);
