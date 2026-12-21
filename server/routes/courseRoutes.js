import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  enrollInCourse,
  getEnrolledCourses,
} from '../controllers/courseController.js';
import { getCourseLessons } from '../controllers/lessonController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getCourses);
router.get('/enrolled/me', protect, getEnrolledCourses);
router.get('/:courseId/lessons', getCourseLessons);
router.get('/:id', getCourseById);
router.post('/:id/enroll', protect, enrollInCourse);

export default router;
