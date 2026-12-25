import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_QUESTIONS } from '../data/curatedQuestions.js';
import {
  normalizeQuestionText,
  selectCuratedQuestions,
} from '../services/curatedQuizService.js';
import { parseAndValidateAiQuestions } from '../services/aiService.js';

describe('Curated Question Selection & Deduplication', () => {
  it('never repeats the same question within a single quiz', () => {
    const result = selectCuratedQuestions({
      pool: CURATED_QUESTIONS,
      language: 'Java',
      topic: 'All Topics',
      difficulty: 'Beginner',
      questionType: 'Mixed',
      count: 7,
    });

    assert.equal(result.questions.length, 7);
    const uniqueTexts = new Set(result.questions.map((q) => normalizeQuestionText(q.question)));
    assert.equal(uniqueTexts.size, 7);
  });

  it('prioritizes unseen questions over attempted and previously solved questions', () => {
    const javaBeginner = CURATED_QUESTIONS.filter(
      (q) => q.language === 'Java' && q.difficulty === 'Beginner'
    );
    assert.ok(javaBeginner.length >= 3);

    const solvedQ = javaBeginner[0];
    const attemptedQ = javaBeginner[1];
    const solvedSet = new Set([normalizeQuestionText(solvedQ.question)]);
    const attemptedSet = new Set([
      normalizeQuestionText(solvedQ.question),
      normalizeQuestionText(attemptedQ.question),
    ]);

    const result = selectCuratedQuestions({
      pool: CURATED_QUESTIONS,
      attemptedSet,
      solvedSet,
      language: 'Java',
      topic: 'All Topics',
      difficulty: 'Beginner',
      questionType: 'Mixed',
      count: 3,
    });

    const selectedKeys = new Set(result.questions.map((q) => normalizeQuestionText(q.question)));
    assert.equal(selectedKeys.has(normalizeQuestionText(solvedQ.question)), false);
    assert.equal(selectedKeys.has(normalizeQuestionText(attemptedQ.question)), false);
    assert.equal(result.meta.unseenCount, 3);
  });

  it('handles exhausted question banks gracefully without duplicating questions', () => {
    const smallPool = CURATED_QUESTIONS.filter((q) => q.language === 'C++');
    assert.ok(smallPool.length < 7);

    const result = selectCuratedQuestions({
      pool: smallPool,
      language: 'C++',
      topic: 'All Topics',
      difficulty: 'Beginner',
      questionType: 'Mixed',
      count: 7,
    });

    assert.equal(result.questions.length, smallPool.length);
    assert.equal(result.meta.bankExhausted, true);
    assert.ok(result.meta.notice.includes('without duplicates'));
  });
});

describe('AI Quiz Response Parsing & Validation', () => {
  it('parses markdown-fenced JSON and excludes previously seen questions', () => {
    const fenced = `\`\`\`json
[
  {
    "type": "Output Prediction",
    "question": "What does System.out.println(2 + 3); print?",
    "options": ["23", "5", "2+3", "Error"],
    "correctAnswer": 1,
    "explanation": "2 + 3 evaluates to integer 5."
  },
  {
    "type": "Conceptual",
    "question": "Already seen question about Java?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 0,
    "explanation": "Should be excluded."
  }
]
\`\`\``;

    const validated = parseAndValidateAiQuestions(fenced, 5, ['Already seen question about Java?']);
    assert.equal(validated.length, 1);
    assert.equal(validated[0].type, 'Output Prediction');
    assert.equal(validated[0].correctAnswer, 1);
  });

  it('rejects malformed AI responses with statusCode 502', () => {
    const invalid = JSON.stringify([
      {
        type: 'Conceptual',
        question: 'Bad',
        options: ['Only one'],
        correctAnswer: 9,
        explanation: '',
      },
    ]);

    assert.throws(
      () => parseAndValidateAiQuestions(invalid, 5),
      (err) => err.statusCode === 502
    );
  });
});
