import TopicMastery from '../models/TopicMastery.js';
import { askAiMentor, isAiConfigured } from '../services/aiService.js';

export async function getAiStatus(_req, res) {
  res.json({ configured: isAiConfigured() });
}

export async function chatWithMentor(req, res, next) {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      return res.status(400).json({ message: 'Please enter a question for the AI Mentor.' });
    }
    if (message.length > 2000) {
      return res.status(400).json({ message: 'Message is too long (max 2000 characters).' });
    }

    const weakMasteries = await TopicMastery.find({
      user: req.user._id,
      questionsAttempted: { $gt: 0 },
      accuracy: { $lt: 70 },
    })
      .populate('topic', 'title')
      .limit(3);

    const weakTopics = weakMasteries.map((m) => m.topic?.title).filter(Boolean);

    const reply = await askAiMentor({
      message,
      studentLevel: req.user?.skillLevel || 'Beginner',
      weakTopics,
    });

    res.json({ reply });
  } catch (err) {
    next(err);
  }
}
