import { Router } from 'express';
import {
  adminCreateExam, adminUpdateExam, adminDeleteExam,
  adminCreateResult, adminDeleteResult,
  adminCreateAdmitCard, adminDeleteAdmitCard,
  adminCreateCategory, adminDeleteCategory,
  adminGetStats, adminGetUsers, adminDeleteUser,
} from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { getExams } from '../controllers/examController';
import { getResults, getAdmitCards } from '../controllers/resultController';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// Stats
router.get('/stats', adminGetStats);

// Exams
router.get('/exams', getExams);
router.post('/exams', adminCreateExam);
router.put('/exams/:id', adminUpdateExam);
router.delete('/exams/:id', adminDeleteExam);

// Results
router.get('/results', getResults);
router.post('/results', adminCreateResult);
router.delete('/results/:id', adminDeleteResult);

// Admit Cards
router.get('/admit-cards', getAdmitCards);
router.post('/admit-cards', adminCreateAdmitCard);
router.delete('/admit-cards/:id', adminDeleteAdmitCard);

// Categories
router.post('/categories', adminCreateCategory);
router.delete('/categories/:id', adminDeleteCategory);

// Users
router.get('/users', adminGetUsers);
router.delete('/users/:id', adminDeleteUser);

export default router;
