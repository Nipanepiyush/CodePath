import { Router } from 'express';
import { getMyProgress } from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me', protect, getMyProgress);

export default router;
