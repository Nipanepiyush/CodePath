import { Router } from 'express';
import {
  getQuestions,
  attemptQuestion,
  toggleBookmark,
  getMyBookmarks,
  getIncorrectRevisionQuestions,
  getMyQuestionStats,
  createQuestionDraft,
  validateQuestionDraft,
} from '../controllers/questionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getQuestions);
router.get('/bookmarks/me', getMyBookmarks);
router.get('/revision/me', getIncorrectRevisionQuestions);
router.get('/stats/me', getMyQuestionStats);
router.post('/admin/draft', createQuestionDraft);
router.patch('/admin/:id/validate', validateObjectId('id'), validateQuestionDraft);
router.post('/:id/attempt', validateObjectId('id'), attemptQuestion);
router.post('/:id/bookmark', validateObjectId('id'), toggleBookmark);

export default router;
