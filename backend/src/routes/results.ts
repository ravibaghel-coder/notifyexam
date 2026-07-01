import { Router } from 'express';
import { getResults } from '../controllers/resultController';

const router = Router();
router.get('/', getResults);

export default router;
