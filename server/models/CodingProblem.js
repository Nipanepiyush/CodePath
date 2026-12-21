import mongoose from 'mongoose';

const codingProblemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    language: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    topic: { type: String, required: true },
    description: { type: String, required: true },
    inputFormat: { type: String, default: '' },
    outputFormat: { type: String, default: '' },
    sampleInput: { type: String, required: true },
    sampleOutput: { type: String, required: true },
    constraints: [{ type: String }],
    starterCode: { type: String, default: '' },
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
