import mongoose from 'mongoose';

const subtopicSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Subtopic', subtopicSchema);
