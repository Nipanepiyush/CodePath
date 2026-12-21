import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'Multiple-choice',
        'Output Prediction',
        'Conceptual',
        'Debugging',
        'Logical',
        'Code-based',
      ],
      default: 'Multiple-choice',
    },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    language: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    questions: [quizQuestionSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Quiz', quizSchema);
