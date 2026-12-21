import { Router } from 'express';
import {
  getProblems,
  getProblemById,
  getProgressiveHint,
  submitSolution,
  getMySubmissions,
} from '../controllers/codingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/problems', getProblems);
router.get('/problems/:id', getProblemById);
router.get('/problems/:id/hint', protect, getProgressiveHint);
router.post('/problems/:id/submit', protect, submitSolution);
router.get('/submissions/me', protect, getMySubmissions);

export default router;
