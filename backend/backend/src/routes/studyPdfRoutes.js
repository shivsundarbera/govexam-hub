import { Router } from 'express';
import * as studyPdfCtrl from '../controllers/studyPdfController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, studyPdfCtrl.listStudyPdfs);
router.get('/:id/download', protect, studyPdfCtrl.downloadStudyPdf);

export default router;
