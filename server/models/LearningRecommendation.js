import mongoose from 'mongoose';

const learningRecommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    type: {
      type: String,
      enum: ['weak_topic', 'revision', 'next_topic', 'harder_practice', 'fundamentals'],
      required: true,
    },
    title: { type: String, required: true },
    reason: { type: String, required: true },
    priority: { type: Number, default: 1 },
    actionUrl: { type: String, default: '/courses' },
    isDismissed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('LearningRecommendation', learningRecommendationSchema);
