import { Router } from 'express';
import {
  getLearningLevels,
  getTopicDetails,
  getMyMasteryOverview,
  getRecommendations,
} from '../controllers/learningController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/levels', getLearningLevels);
router.get('/mastery', getMyMasteryOverview);
router.get('/recommendations', getRecommendations);
router.get('/topics/:slug', getTopicDetails);

export default router;
