import { Router } from 'express';
import { z } from 'zod';
import { checkEligibility } from '../controllers/eligibilityController';
import { validate } from '../middleware/validate';

const router = Router();

const eligibilitySchema = z.object({
  age: z.number().min(16).max(60),
  qualification: z.enum(['10th', '12th', 'diploma', 'graduation', 'post_graduation', 'phd']),
  category: z.enum(['GEN', 'OBC', 'SC', 'ST', 'EWS']),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  state: z.string().optional(),
});

router.post('/', validate(eligibilitySchema), checkEligibility);

export default router;
