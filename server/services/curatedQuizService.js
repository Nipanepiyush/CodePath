import Quiz from '../models/Quiz.js';
import QuizResult from '../models/QuizResult.js';
import Question from '../models/Question.js';
import QuestionAttempt from '../models/QuestionAttempt.js';
import Course from '../models/Course.js';
import { CURATED_QUESTIONS } from '../data/curatedQuestions.js';

const DIFFICULTY_RANK = { Beginner: 0, Intermediate: 1, Advanced: 2 };

export function normalizeQuestionText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function mapDbDifficulty(level) {
  if (level === 'Ultra Beginner' || level === 'Beginner') return 'Beginner';
  if (level === 'Intermediate' || level === 'Upper Intermediate') return 'Intermediate';
  return 'Advanced';
}

function mapDbQuestionType(type) {
  if (type === 'Logic-based') return 'Logical';
  if (type === 'Syntax' || type === 'Real-world Scenario') return 'Multiple-choice';
  const allowed = ['Multiple-choice', 'Output Prediction', 'Conceptual', 'Debugging', 'Logical', 'Code-based'];
  return allowed.includes(type) ? type : 'Multiple-choice';
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function matchesLanguage(itemLang, requestedLang) {
  const a = String(itemLang || '').toLowerCase().trim();
  const b = String(requestedLang || '').toLowerCase().trim();
  if (!b) return true;
  if (a === b) return true;
  if (b.includes('data structures') && (a.includes('data structures') || a === 'dsa')) return true;
  if (b === 'react.js' && a.includes('react')) return true;
  return false;
}

/**
 * Collects normalized question texts that a user has already attempted or solved correctly
 * across Quiz, QuizResult, and QuestionAttempt records.
 */
export async function getUserQuestionHistory(userId) {
  const [pastQuizzes, pastResults, pastAttempts] = await Promise.all([
    Quiz.find({ user: userId }).select('questions.question').lean(),
    QuizResult.find({ user: userId }).select('quiz answersSubmitted').populate('quiz', 'questions').lean(),
    QuestionAttempt.find({ user: userId }).select('isCorrect question').populate('question', 'questionText').lean(),
  ]);

  const attemptedSet = new Set();
  const solvedSet = new Set();

  for (const quiz of pastQuizzes) {
    for (const q of quiz.questions || []) {
      const key = normalizeQuestionText(q.question);
      if (key) attemptedSet.add(key);
    }
  }

  for (const result of pastResults) {
    const questions = result.quiz?.questions || [];
    const submitted = result.answersSubmitted || [];
    questions.forEach((q, idx) => {
      const key = normalizeQuestionText(q.question);
      if (!key) return;
      attemptedSet.add(key);
      if (submitted[idx] === q.correctAnswer) {
        solvedSet.add(key);
      }
    });
  }

  for (const attempt of pastAttempts) {
    const key = normalizeQuestionText(attempt.question?.questionText);
    if (!key) continue;
    attemptedSet.add(key);
    if (attempt.isCorrect) {
      solvedSet.add(key);
    }
  }

  return { attemptedSet, solvedSet };
}

/**
 * Loads published MongoDB Question documents + static CURATED_QUESTIONS,
 * deduplicated by normalized question text.
 */
export async function loadCuratedPool(language) {
  const pool = [];
  const seen = new Set();

  const matchingCourses = await Course.find({}).select('_id title').lean();
  const matchingCourseIds = matchingCourses
    .filter((c) => matchesLanguage(c.title, language))
    .map((c) => c._id);

  const dbFilter = { validationStatus: 'published' };
  if (matchingCourseIds.length > 0) {
    dbFilter.course = { $in: matchingCourseIds };
  }

  const dbQuestions = await Question.find(dbFilter)
    .populate('course', 'title')
    .populate('topic', 'title')
    .lean();

  for (const doc of dbQuestions) {
    const key = normalizeQuestionText(doc.questionText);
    if (!key || seen.has(key)) continue;
    if (!Array.isArray(doc.options) || doc.options.length !== 4) continue;
    seen.add(key);
    pool.push({
      language: doc.course?.title || language,
      topic: doc.topic?.title || 'General',
      difficulty: mapDbDifficulty(doc.difficultyLevel),
      type: mapDbQuestionType(doc.questionType),
      question: doc.questionText,
      options: doc.options,
      correctAnswer: doc.correctAnswer,
      explanation: doc.explanation,
    });
  }

  for (const item of CURATED_QUESTIONS) {
    const key = normalizeQuestionText(item.question);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    pool.push(item);
  }

  return pool;
}

/**
 * Selects unique, non-repeating curated questions prioritizing unseen -> unsolved -> solved,
 * matching language, topic, difficulty progression, and question type.
 */
export function selectCuratedQuestions({
  pool,
  attemptedSet = new Set(),
  solvedSet = new Set(),
  language = 'Java',
  topic = 'All Topics',
  difficulty = 'Beginner',
  questionType = 'Mixed',
  count = 5,
}) {
  const languagePool = pool.filter((q) => matchesLanguage(q.language, language));
  const candidatePool = languagePool.length > 0 ? languagePool : pool;

  const cleanTopic = String(topic || '').trim().toLowerCase();
  const hasSpecificTopic =
    Boolean(cleanTopic) && cleanTopic !== 'all topics' && cleanTopic !== 'general';
  const targetDiffRank = DIFFICULTY_RANK[difficulty] ?? 0;

  // Deduplicate candidates first
  const uniqueMap = new Map();
  for (const q of candidatePool) {
    const key = normalizeQuestionText(q.question);
    if (key && !uniqueMap.has(key)) {
      uniqueMap.set(key, { ...q, _key: key });
    }
  }

  const scored = Array.from(uniqueMap.values()).map((q) => {
    const isSolved = solvedSet.has(q._key);
    const isAttempted = attemptedSet.has(q._key);
    const seenTier = !isAttempted && !isSolved ? 0 : !isSolved ? 1 : 2;

    const topicMatch = !hasSpecificTopic
      ? 0
      : q.topic.toLowerCase().includes(cleanTopic) || cleanTopic.includes(q.topic.toLowerCase())
        ? 0
        : 1;

    const qDiffRank = DIFFICULTY_RANK[q.difficulty] ?? 0;
    const diffDistance =
      qDiffRank === targetDiffRank
        ? 0
        : qDiffRank > targetDiffRank
          ? qDiffRank - targetDiffRank
          : (targetDiffRank - qDiffRank) + 0.5; // prefer progressing forward over stepping backward

    const typeMatch =
      !questionType || questionType === 'Mixed' || q.type === questionType ? 0 : 1;

    return { q, seenTier, topicMatch, diffDistance, typeMatch };
  });

  // Group by priority tuple so we can shuffle within each equal-priority bucket
  const buckets = new Map();
  for (const entry of scored) {
    const bucketKey = `${entry.seenTier}|${entry.topicMatch}|${entry.diffDistance}|${entry.typeMatch}`;
    if (!buckets.has(bucketKey)) buckets.set(bucketKey, []);
    buckets.get(bucketKey).push(entry.q);
  }

  const sortedBucketKeys = Array.from(buckets.keys()).sort((a, b) => {
    const [sA, tA, dA, tyA] = a.split('|').map(Number);
    const [sB, tB, dB, tyB] = b.split('|').map(Number);
    return sA - sB || tA - tB || dA - dB || tyA - tyB;
  });

  const ordered = [];
  for (const key of sortedBucketKeys) {
    ordered.push(...shuffleArray(buckets.get(key)));
  }

  const selected = ordered.slice(0, count);
  const unseenCount = selected.filter((q) => !attemptedSet.has(q._key) && !solvedSet.has(q._key)).length;
  const repeatedSolvedCount = selected.filter((q) => solvedSet.has(q._key)).length;
  const bankExhausted = selected.length < count || repeatedSolvedCount > 0;

  let notice = '';
  if (selected.length < count) {
    notice = `Only ${selected.length} unique curated question(s) are currently available for ${language}. Showing all available unique questions without duplicates.`;
  } else if (repeatedSolvedCount > 0 && unseenCount === 0) {
    notice = `You have already solved all available curated ${language} questions! Reviewing ${selected.length} unique questions for reinforcement.`;
  }

  return {
    questions: selected.map((q) => ({
      type: q.type,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    })),
    meta: {
      requestedCount: count,
      returnedCount: selected.length,
      unseenCount,
      repeatedSolvedCount,
      bankExhausted,
      notice,
    },
  };
}
