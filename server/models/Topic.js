import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    levelNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },
    levelName: {
      type: String,
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    order: { type: Number, required: true },
    prerequisiteTopicSlug: { type: String, default: null },
    estimatedMinutes: { type: Number, default: 30 },
  },
  { timestamps: true }
);

topicSchema.index({ course: 1, levelNumber: 1, order: 1 });

export default mongoose.model('Topic', topicSchema);
