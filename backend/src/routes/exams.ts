import { Router } from 'express';
import {
  getExams, getExamBySlug, getCategories,
  saveExam, unsaveExam, getSavedExams,
} from '../controllers/examController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', getExams);
router.get('/categories', getCategories);
router.get('/:slug', getExamBySlug);

// Protected
router.post('/save', authenticate, saveExam);
router.delete('/save/:examId', authenticate, unsaveExam);
router.get('/user/saved', authenticate, getSavedExams);

export default router;
