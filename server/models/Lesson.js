import mongoose from 'mongoose';

const practiceQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    answerIndex: { type: Number, required: true },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    chapterSlug: { type: String, required: true },
    chapterTitle: { type: String, required: true },
    order: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    explanation: { type: String, required: true },
    syntax: { type: String, default: '' },
    codeExample: { type: String, default: '' },
    output: { type: String, default: '' },
    practicalExample: { type: String, default: '' },
    keyPoints: [{ type: String }],
    practiceQuestions: [practiceQuestionSchema],
    duration: { type: String, default: '20 min' },
  },
  { timestamps: true }
);

export default mongoose.model('Lesson', lessonSchema);
