import { Router } from 'express';
import { getAdmitCards } from '../controllers/resultController';

const router = Router();
router.get('/', getAdmitCards);

export default router;
