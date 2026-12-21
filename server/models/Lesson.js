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
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
      index: true,
    },
    subtopic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subtopic',
      default: null,
    },
    levelNumber: { type: Number, default: 2, min: 1, max: 8 },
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

    // 7-Section Lesson Content Engine
    theory: {
      definition: { type: String, default: '' },
      importance: { type: String, default: '' },
      realWorldApplications: [{ type: String }],
      advantages: [{ type: String }],
      limitations: [{ type: String }],
      terminology: [{ term: String, meaning: String }],
    },
    conceptual: {
      internalWorking: { type: String, default: '' },
      stepByStep: [{ type: String }],
      visualDiagram: { type: String, default: '' },
      misconceptions: [{ type: String }],
    },
    syntaxDetails: {
      parts: [{ token: String, role: String }],
      commonMistakes: [{ type: String }],
    },
    practicalExamples: [
      {
        level: { type: String, enum: ['Basic', 'Intermediate', 'Advanced'] },
        title: String,
        code: String,
        output: String,
        lineByLine: [{ type: String }],
      },
    ],
    commonErrors: [
      {
        errorTitle: String,
        whyItOccurs: String,
        howToDebug: String,
        correctedCode: String,
      },
    ],
    quickRevision: {
      shortNotes: [{ type: String }],
      interviewQuestions: [{ question: String, answer: String }],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Lesson', lessonSchema);
