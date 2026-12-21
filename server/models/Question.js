import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    questionCode: { type: String, required: true, unique: true, trim: true },
    contentHash: { type: String, required: true, unique: true },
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
    subtopic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subtopic',
      default: null,
    },
    questionText: { type: String, required: true, trim: true },
    questionType: {
      type: String,
      enum: [
        'Conceptual',
        'Syntax',
        'Output Prediction',
        'Debugging',
        'Logic-based',
        'Code-based',
        'Real-world Scenario',
      ],
      default: 'Conceptual',
      index: true,
    },
    options: {
      type: [String],
      validate: [(arr) => arr.length === 4, 'Exactly 4 options are required'],
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explanation: { type: String, required: true },
    difficultyLevel: {
      type: String,
      enum: [
        'Ultra Beginner',
        'Beginner',
        'Intermediate',
        'Upper Intermediate',
        'Advanced',
        'Expert',
        'Extreme',
      ],
      default: 'Beginner',
      index: true,
    },
    conceptTested: { type: String, default: '' },
    estimatedTimeSeconds: { type: Number, default: 45 },
    tags: [{ type: String }],
    validationStatus: {
      type: String,
      enum: ['draft', 'reviewed', 'published'],
      default: 'published',
      index: true,
    },
    sourceMetadata: {
      source: { type: String, default: 'curated' },
      reviewedBy: { type: String, default: 'CodePath Curriculum Team' },
    },
  },
  { timestamps: true }
);

questionSchema.index({ course: 1, topic: 1, difficultyLevel: 1, validationStatus: 1 });

export default mongoose.model('Question', questionSchema);
