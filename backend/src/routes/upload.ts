import { Router, Request, Response } from 'express';
import { uploadPDF, uploadImage } from '../utils/cloudinary';
import { authenticate, requireAdmin } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/response';

const router = Router();

router.use(authenticate, requireAdmin);

router.post('/pdf', uploadPDF.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    errorResponse(res, 'No file uploaded', 400);
    return;
  }
  successResponse(res, { url: (req.file as Express.Multer.File & { path: string }).path }, 'PDF uploaded');
});

router.post('/image', uploadImage.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    errorResponse(res, 'No file uploaded', 400);
    return;
  }
  successResponse(res, { url: (req.file as Express.Multer.File & { path: string }).path }, 'Image uploaded');
});

export default router;
