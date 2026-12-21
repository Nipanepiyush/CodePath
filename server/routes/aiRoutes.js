import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithMentor, getAiStatus } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many AI requests. Please wait a few minutes and try again.' },
});

router.get('/status', protect, getAiStatus);
router.post('/chat', protect, aiLimiter, chatWithMentor);

export default router;
