import mongoose from 'mongoose';

const referenceSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    chapterId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    sourceName: {
      type: String,
      required: true,
      trim: true,
    },
    sourceType: {
      type: String,
      enum: ['article', 'official_documentation', 'book', 'practice'],
      required: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      default: null,
    },
    relevantChapter: {
      type: String,
      default: '',
    },
    pageRange: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedReadingTime: {
      type: String,
      default: '',
    },
    verified: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'outdated', 'unavailable'],
      default: 'active',
    },
    lastVerifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

referenceSchema.index({ courseId: 1, chapterId: 1, verified: 1, status: 1 });
referenceSchema.index({ courseId: 1, chapterId: 1, url: 1 }, { unique: true });

export default mongoose.model('Reference', referenceSchema);
