import mongoose from 'mongoose';

const bookChapterSchema = new mongoose.Schema(
  {
    chapterNumber: { type: Number },
    title: { type: String, required: true },
    pageRange: { type: String, default: '' },
  },
  { _id: false }
);

const bookSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    authors: [{ type: String, required: true }],
    edition: { type: String, default: '' },
    publisher: { type: String, default: '' },
    isbn: { type: String, default: '' },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    topicsCovered: [{ type: String }],
    chapters: [bookChapterSchema],
    coverImage: { type: String, default: '' },
    officialUrl: { type: String, required: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Book', bookSchema);
