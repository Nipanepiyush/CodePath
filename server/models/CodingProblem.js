import mongoose from 'mongoose';

const codingProblemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    language: { type: String, required: true },
    puzzleType: {
      type: String,
      enum: [
        'Predict the output',
        'Find the error',
        'Complete missing code',
        'Arrange code in correct order',
        'Write a program from scratch',
        'Optimize the solution',
        'Explain what the code does',
        'Find the logical mistake',
      ],
      default: 'Write a program from scratch',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert', 'Extreme'],
      default: 'Easy',
    },
    topic: { type: String, required: true },
    relatedConcept: { type: String, default: '' },
    description: { type: String, required: true },
    inputFormat: { type: String, default: '' },
    outputFormat: { type: String, default: '' },
    sampleInput: { type: String, required: true },
    sampleOutput: { type: String, required: true },
    constraints: [{ type: String }],
    starterCode: { type: String, default: '' },
    hints: [{ type: String }],
    expectedSolution: { type: String, default: '' },
    explanation: { type: String, default: '' },
    expectedKeywords: [{ type: String }],
  },
  { timestamps: true }
);

export const CodingProblem = mongoose.model('CodingProblem', codingProblemSchema);

const codeSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodingProblem',
      required: true,
    },
    language: { type: String, required: true },
    code: { type: String, required: true },
    status: {
      type: String,
      enum: ['Accepted (Static Evaluation)', 'Needs Review'],
      required: true,
    },
    feedback: { type: String, required: true },
  },
  { timestamps: true }
);

export const CodeSubmission = mongoose.model('CodeSubmission', codeSubmissionSchema);
