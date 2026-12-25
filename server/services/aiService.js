import axios from 'axios';

const ALLOWED_QUIZ_TYPES = [
  'Multiple-choice',
  'Output Prediction',
  'Conceptual',
  'Debugging',
  'Logical',
  'Code-based',
];

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function isAiConfigured() {
  const key = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  return Boolean(
    key &&
      key !== 'your_ai_api_key' &&
      model &&
      model !== 'your_configured_model'
  );
}

function resolveBaseUrl() {
  if (process.env.AI_BASE_URL) {
    return process.env.AI_BASE_URL.replace(/\/+$/, '');
  }
  if (String(process.env.AI_API_KEY || '').startsWith('AIza')) {
    return 'https://generativelanguage.googleapis.com/v1beta/openai';
  }
  return 'https://api.openai.com/v1';
}

function getClient() {
  return axios.create({
    baseURL: resolveBaseUrl(),
    timeout: 35000,
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });
}

function extractJsonPayload(raw) {
  const stripped = String(raw || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    const startIdx = stripped.indexOf('[');
    const endIdx = stripped.lastIndexOf(']');
    if (startIdx !== -1 && endIdx > startIdx) {
      return JSON.parse(stripped.slice(startIdx, endIdx + 1));
    }
    throw new Error('AI returned malformed JSON that could not be parsed.');
  }
}

export function parseAndValidateAiQuestions(raw, count = 5, excludeQuestions = []) {
  const parsedRaw = extractJsonPayload(raw);
  const items = Array.isArray(parsedRaw)
    ? parsedRaw
    : Array.isArray(parsedRaw?.questions)
      ? parsedRaw.questions
      : null;

  if (!items || items.length === 0) {
    const err = new Error('AI returned an empty or invalid quiz structure.');
    err.statusCode = 502;
    throw err;
  }

  const seen = new Set(excludeQuestions.map(normalizeText).filter(Boolean));
  const validated = [];

  for (const q of items) {
    if (!q || typeof q !== 'object') continue;
    const questionText = String(q.question || '').trim();
    if (questionText.length < 8) continue;

    const key = normalizeText(questionText);
    if (seen.has(key)) continue;

    if (!Array.isArray(q.options) || q.options.length < 4) continue;
    const options = q.options.slice(0, 4).map((o) => String(o ?? '').trim());
    if (options.some((o) => !o) || new Set(options.map(normalizeText)).size < 4) {
      continue;
    }

    const correctAnswer = Number(q.correctAnswer);
    if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer > 3) {
      continue;
    }

    const explanation = String(q.explanation || '').trim();
    if (!explanation) continue;

    const type = ALLOWED_QUIZ_TYPES.includes(q.type) ? q.type : 'Multiple-choice';

    seen.add(key);
    validated.push({
      type,
      question: questionText,
      options,
      correctAnswer,
      explanation,
    });

    if (validated.length >= count) break;
  }

  if (validated.length === 0) {
    const err = new Error('AI-generated questions failed validation checks. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  return validated;
}

function mapAiProviderError(err) {
  if (err.statusCode) return err;

  const status = err.response?.status;
  const providerData = err.response?.data?.error || err.response?.data || {};
  const providerCode = providerData.code || providerData.type || '';
  const providerMsg = typeof providerData.message === 'string' ? providerData.message : '';

  if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) {
    const mapped = new Error('AI quiz generation timed out. Try requesting fewer questions or retry in a moment.');
    mapped.statusCode = 504;
    return mapped;
  }

  if (status === 401 || status === 403) {
    const mapped = new Error('AI provider authentication failed. Please verify AI_API_KEY in server configuration.');
    mapped.statusCode = 502;
    return mapped;
  }

  if (status === 429) {
    const isQuota =
      providerCode === 'insufficient_quota' ||
      providerCode === 'credit_balance_exhausted' ||
      providerMsg.toLowerCase().includes('credits') ||
      providerMsg.toLowerCase().includes('quota');

    const mapped = new Error(
      isQuota
        ? 'AI provider quota/credits are exhausted. Please add API credits or update AI_API_KEY, or use Curated Question Bank mode.'
        : 'AI provider rate limit reached. Please wait a few seconds and try again.'
    );
    mapped.statusCode = isQuota ? 503 : 429;
    return mapped;
  }

  if (status >= 400) {
    const mapped = new Error(providerMsg || `AI provider error (HTTP ${status}).`);
    mapped.statusCode = status >= 500 ? 502 : status;
    return mapped;
  }

  const mapped = new Error(err.message || 'Failed to communicate with AI provider.');
  mapped.statusCode = 502;
  return mapped;
}

export async function generateQuizWithAI({
  language,
  topic,
  difficulty,
  count = 5,
  questionType = 'Mixed',
  excludeQuestions = [],
}) {
  if (!isAiConfigured()) {
    const err = new Error('AI provider is not configured. Please set AI_API_KEY and AI_MODEL in server/.env.');
    err.statusCode = 503;
    throw err;
  }

  const recentExclusionSnippet =
    excludeQuestions.length > 0
      ? `\nDo NOT repeat or closely rephrase any of these previously seen questions:\n- ${excludeQuestions.slice(0, 12).join('\n- ')}`
      : '';

  const prompt = `Generate ${count} unique ${difficulty} level programming quiz questions for ${language} on the topic "${topic}".
Question format preference: ${questionType} (allowed types: "Multiple-choice", "Output Prediction", "Conceptual", "Debugging", "Logical", "Code-based").
Return ONLY a valid JSON array of objects, each with:
- "type": one of the allowed types
- "question": string (clear, self-contained, includes code snippet if applicable)
- "options": array of 4 distinct non-empty strings
- "correctAnswer": integer index (0 to 3)
- "explanation": concise string explaining why the answer is correct.${recentExclusionSnippet}`;

  try {
    const client = getClient();
    const response = await client.post('/chat/completions', {
      model: process.env.AI_MODEL,
      temperature: 0.7,
      max_tokens: 2200,
      messages: [
        {
          role: 'system',
          content: 'You are a programming instructor. Return strictly valid JSON arrays without markdown fences or extra text.',
        },
        { role: 'user', content: prompt },
      ],
    });

    const raw = response.data?.choices?.[0]?.message?.content?.trim() || '';
    return parseAndValidateAiQuestions(raw, count, excludeQuestions);
  } catch (err) {
    throw mapAiProviderError(err);
  }
}

export async function askAiMentor({ message, studentLevel = 'Beginner', weakTopics = [] }) {
  if (!isAiConfigured()) {
    const err = new Error('AI Mentor is not configured. Please set AI_API_KEY and AI_MODEL in server/.env.');
    err.statusCode = 503;
    throw err;
  }

  const weakContext =
    weakTopics.length > 0
      ? `The student currently needs extra practice in: ${weakTopics.join(', ')}.`
      : '';

  try {
    const client = getClient();
    const response = await client.post('/chat/completions', {
      model: process.env.AI_MODEL,
      temperature: 0.5,
      max_tokens: 800,
      messages: [
        {
          role: 'system',
          content: `You are CodePath AI Tutor, a friendly programming instructor for ${studentLevel} students.
- Explain concepts in simple, beginner-friendly English without assuming prior jargon.
- Explain code line by line when asked.
- If the student asks for a HINT on a problem or quiz, give a guiding hint and ask a reflective question instead of immediately giving away the full solution.
- Explain wrong answers clearly and recommend next practice topics.
${weakContext}`,
        },
        { role: 'user', content: message },
      ],
    });

    const reply = response.data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      const err = new Error('Empty response from AI provider.');
      err.statusCode = 502;
      throw err;
    }
    return reply;
  } catch (err) {
    throw mapAiProviderError(err);
  }
}
