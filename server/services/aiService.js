import axios from 'axios';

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

function getClient() {
  const baseURL = process.env.AI_BASE_URL || 'https://api.openai.com/v1';
  return axios.create({
    baseURL,
    timeout: 20000,
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });
}

export async function generateQuizWithAI({ language, topic, difficulty, count = 5, questionType = 'Mixed' }) {
  if (!isAiConfigured()) {
    const err = new Error('AI provider is not configured. Please set AI_API_KEY and AI_MODEL in server/.env.');
    err.statusCode = 503;
    throw err;
  }

  const prompt = `Generate ${count} ${difficulty} level programming quiz questions for ${language} on the topic "${topic}".
Question format preference: ${questionType} (allowed types: "Multiple-choice", "Output Prediction", "Conceptual", "Debugging", "Logical", "Code-based").
Return ONLY a valid JSON array of objects, each with:
- "type": one of the allowed types
- "question": string
- "options": array of 4 strings
- "correctAnswer": integer index (0 to 3)
- "explanation": concise string explaining why the answer is correct.`;

  const client = getClient();
  const response = await client.post('/chat/completions', {
    model: process.env.AI_MODEL,
    temperature: 0.4,
    max_tokens: 1800,
    messages: [
      { role: 'system', content: 'You are a programming instructor. Return strictly valid JSON arrays without markdown fences.' },
      { role: 'user', content: prompt },
    ],
  });

  const raw = response.data?.choices?.[0]?.message?.content?.trim() || '';
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('AI returned an invalid quiz format.');
  }

  return parsed.slice(0, count).map((q) => ({
    type: q.type || 'Multiple-choice',
    question: String(q.question || ''),
    options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['A', 'B', 'C', 'D'],
    correctAnswer: Number.isInteger(q.correctAnswer) && q.correctAnswer >= 0 && q.correctAnswer < 4 ? q.correctAnswer : 0,
    explanation: String(q.explanation || 'Review the concept in the lesson.'),
  }));
}

export async function askAiMentor({ message, studentLevel = 'Beginner' }) {
  if (!isAiConfigured()) {
    const err = new Error('AI Mentor is not configured. Please set AI_API_KEY and AI_MODEL in server/.env.');
    err.statusCode = 503;
    throw err;
  }

  const client = getClient();
  const response = await client.post('/chat/completions', {
    model: process.env.AI_MODEL,
    temperature: 0.5,
    max_tokens: 800,
    messages: [
      {
        role: 'system',
        content: `You are CodePath AI Mentor, a friendly programming tutor for ${studentLevel} students. Explain concepts in simple English, walk through code line by line when asked, help debug errors, give short examples, and suggest what to learn next.`,
      },
      { role: 'user', content: message },
    ],
  });

  const reply = response.data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('Empty response from AI provider.');
  }
  return reply;
}
