import Quiz from '../models/Quiz.js';
import QuizResult from '../models/QuizResult.js';
import { generateQuizWithAI, isAiConfigured } from '../services/aiService.js';
import { createAndDeliverNotification } from '../services/notificationService.js';
import { recordLearningActivity } from '../services/streakService.js';

const CURATED_BANK = [
  {
    language: 'Java',
    topic: 'OOP Concepts',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'Which OOP principle allows a subclass to provide a specific implementation of a method already defined in its parent class?',
    options: ['Encapsulation', 'Method Overriding', 'Abstraction', 'Constructor Chaining'],
    correctAnswer: 1,
    explanation: 'Method overriding lets a child class redefine an inherited method from its superclass with the same signature.',
  },
  {
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    type: 'Output Prediction',
    question: 'What is the output of:\nfor (int i = 1; i <= 3; i++) { System.out.print(i * 2 + " "); }',
    options: ['1 2 3', '2 4 6', '2 4', '1 3 5'],
    correctAnswer: 1,
    explanation: 'i takes values 1, 2, and 3, so i * 2 prints 2, 4, and 6 separated by spaces.',
  },
  {
    language: 'Python',
    topic: 'Data Structures',
    difficulty: 'Beginner',
    type: 'Multiple-choice',
    question: 'Which Python data structure is mutable and preserves insertion order?',
    options: ['tuple', 'list', 'frozenset', 'int'],
    correctAnswer: 1,
    explanation: 'Python lists are mutable sequences that maintain insertion order.',
  },
  {
    language: 'JavaScript',
    topic: 'Async JS',
    difficulty: 'Intermediate',
    type: 'Debugging',
    question: 'Why does `const data = fetch(url); console.log(data.json());` throw a TypeError?',
    options: [
      'fetch() returns a Promise, not the Response object directly',
      'fetch() only works in Node.js',
      'console.log cannot print JSON',
      'url must be an array',
    ],
    correctAnswer: 0,
    explanation: 'fetch() is asynchronous and returns a Promise<Response>. You must await fetch(url) before calling .json().',
  },
  {
    language: 'C++',
    topic: 'Pointers & References',
    difficulty: 'Intermediate',
    type: 'Logical',
    question: 'What is a key difference between a C++ reference and a pointer?',
    options: [
      'A reference cannot be null and must be initialized when declared',
      'A pointer cannot be reassigned',
      'A reference uses more memory than a class',
      'Pointers only work for integers',
    ],
    correctAnswer: 0,
    explanation: 'In C++, references must be bound to a valid object at initialization and cannot be reseated or null.',
  },
  {
    language: 'React.js',
    topic: 'Hooks',
    difficulty: 'Intermediate',
    type: 'Code-based',
    question: 'In React, what happens if you pass an empty dependency array `[]` to `useEffect(fn, [])`?',
    options: [
      'The effect runs on every single render',
      'The effect runs only once after the initial mount',
      'The effect never runs',
      'React throws a syntax error',
    ],
    correctAnswer: 1,
    explanation: 'An empty dependency array tells React the effect depends on no reactive values, so it runs once on mount.',
  },
];

function sanitizeQuizForClient(quizDoc) {
  return {
    _id: quizDoc._id,
    language: quizDoc.language,
    topic: quizDoc.topic,
    difficulty: quizDoc.difficulty,
    createdAt: quizDoc.createdAt,
    questions: quizDoc.questions.map((q, index) => ({
      index,
      type: q.type,
      question: q.question,
      options: q.options,
    })),
  };
}

export async function generateQuiz(req, res, next) {
  try {
    const {
      language = 'Java',
      topic = 'General',
      difficulty = 'Beginner',
      count = 5,
      questionType = 'Mixed',
      mode = 'ai',
    } = req.body;

    const numQuestions = Math.min(Math.max(Number(count) || 5, 1), 15);
    let questions;

    if (mode === 'bank') {
      const filtered = CURATED_BANK.filter(
        (q) => q.language.toLowerCase() === language.toLowerCase()
      );
      const pool = filtered.length > 0 ? filtered : CURATED_BANK;
      questions = Array.from({ length: numQuestions }, (_, i) => {
        const item = pool[i % pool.length];
        return {
          type: item.type,
          question: item.question,
          options: item.options,
          correctAnswer: item.correctAnswer,
          explanation: item.explanation,
        };
      });
    } else {
      if (!isAiConfigured()) {
        return res.status(503).json({
          message: 'AI quiz provider is not configured on the server. Set AI_API_KEY and AI_MODEL in server/.env, or select Curated Bank mode.',
          aiConfigured: false,
        });
      }
      questions = await generateQuizWithAI({
        language,
        topic,
        difficulty,
        count: numQuestions,
        questionType,
      });
    }

    const quiz = await Quiz.create({
      user: req.user._id,
      language,
      topic,
      difficulty,
      questions,
    });

    res.status(201).json({ quiz: sanitizeQuizForClient(quiz) });
  } catch (err) {
    next(err);
  }
}

export async function getQuizzes(req, res, next) {
  try {
    const quizzes = await Quiz.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ quizzes: quizzes.map(sanitizeQuizForClient) });
  } catch (err) {
    next(err);
  }
}

export async function getQuizById(req, res, next) {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    res.json({ quiz: sanitizeQuizForClient(quiz) });
  } catch (err) {
    next(err);
  }
}

export async function submitQuiz(req, res, next) {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const submitted = Array.isArray(req.body.answers) ? req.body.answers : [];
    let correctAnswers = 0;

    const breakdown = quiz.questions.map((q, idx) => {
      const rawAns = submitted[idx];
      const userAnswer = Number.isInteger(rawAns) ? rawAns : -1;
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correctAnswers += 1;

      return {
        index: idx,
        type: q.type,
        question: q.question,
        options: q.options,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = quiz.questions.length;
    const incorrectAnswers = totalQuestions - correctAnswers;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const result = await QuizResult.create({
      user: req.user._id,
      quiz: quiz._id,
      language: quiz.language,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      score,
      answersSubmitted: breakdown.map((b) => b.userAnswer),
    });

    const streakInfo = await recordLearningActivity(req.user._id, 'quiz_completed', quiz._id);

    if (req.user.notificationPreferences?.achievementNotifications !== false) {
      const totalQuizzes = await QuizResult.countDocuments({ user: req.user._id });
      const firstName = (req.user.name || 'Student').trim().split(' ')[0];
      const msg =
        totalQuizzes === 1
          ? `Congratulations ${firstName}! You completed your first programming quiz with ${score}%.`
          : `Nice work ${firstName}! You scored ${score}% on ${quiz.language} (${quiz.topic}).`;
      await createAndDeliverNotification({
        userId: req.user._id,
        title: 'Quiz Completed',
        message: msg,
        type: 'achievement',
        actionUrl: '/analytics',
      });
    }

    res.status(201).json({
      result: {
        ...result.toObject(),
        breakdown,
      },
      streak: streakInfo,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyQuizResults(req, res, next) {
  try {
    const results = await QuizResult.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ results });
  } catch (err) {
    next(err);
  }
}
