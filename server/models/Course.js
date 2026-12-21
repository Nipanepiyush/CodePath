import mongoose from 'mongoose';

const chapterSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    prerequisiteSlug: { type: String, default: null },
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: true,
    },
    duration: {
      type: String,
      default: '20 hours',
    },
    description: {
      type: String,
      required: true,
    },
    objectives: [{ type: String }],
    chapters: [chapterSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);
