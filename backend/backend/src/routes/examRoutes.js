import { Router } from 'express';
import * as examCtrl from '../controllers/examController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', examCtrl.getExams);
router.get('/:id/subjects', examCtrl.getSubjects);
router.get('/:slug', examCtrl.getExamBySlug);

router.post('/', protect, authorize('admin'), examCtrl.createExam);
router.put('/:id', protect, authorize('admin'), examCtrl.updateExam);
router.delete('/:id', protect, authorize('admin'), examCtrl.deleteExam);

export default router;
