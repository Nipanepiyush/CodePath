import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadAvatarMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/profile/avatar', uploadAvatarMiddleware, uploadAvatar);
router.delete('/profile/avatar', removeAvatar);

export default router;
