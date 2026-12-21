import mongoose from 'mongoose';

const topicMasterySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
    lessonsCompleted: { type: Number, default: 0 },
    totalLessons: { type: Number, default: 0 },
    questionsAttempted: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    puzzlesSolved: { type: Number, default: 0 },
    masteryScore: { type: Number, default: 0 },
    isMastered: { type: Boolean, default: false },
    lastPracticedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

topicMasterySchema.index({ user: 1, topic: 1 }, { unique: true });
topicMasterySchema.index({ user: 1, course: 1 });

export default mongoose.model('TopicMastery', topicMasterySchema);
