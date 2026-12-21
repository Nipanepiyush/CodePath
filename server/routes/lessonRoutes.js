import { Router } from 'express';
import { getLessonById, completeLesson } from '../controllers/lessonController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/:id', getLessonById);
router.post('/:id/complete', protect, completeLesson);

export default router;
