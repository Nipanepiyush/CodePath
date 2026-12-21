import { Router } from 'express';
import {
  generateQuiz,
  getQuizzes,
  getQuizById,
  submitQuiz,
  getMyQuizResults,
} from '../controllers/quizController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.post('/generate', generateQuiz);
router.get('/', getQuizzes);
router.get('/results/me', getMyQuizResults);
router.get('/:id', validateObjectId('id'), getQuizById);
router.post('/:id/submit', validateObjectId('id'), submitQuiz);

export default router;
