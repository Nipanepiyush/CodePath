import { Router } from 'express';
import {
  getChapterReferences,
  getBooks,
  getAllReferencesAdmin,
  createReference,
  updateReference,
  verifyReferenceUrl,
  deleteReference,
  upsertBook,
} from '../controllers/referenceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

// Public/Student endpoints
router.get('/', getChapterReferences);
router.get('/books', getBooks);

// Admin endpoints
router.get('/admin/all', protect, getAllReferencesAdmin);
router.post('/', protect, createReference);
router.put('/:id', protect, validateObjectId('id'), updateReference);
router.patch('/:id/verify', protect, validateObjectId('id'), verifyReferenceUrl);
router.delete('/:id', protect, validateObjectId('id'), deleteReference);
router.post('/books', protect, upsertBook);
router.put('/books/:id', protect, validateObjectId('id'), upsertBook);

export default router;
