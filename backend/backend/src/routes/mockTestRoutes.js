import { Router } from 'express';
import * as mtCtrl from '../controllers/mockTestController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', mtCtrl.getMockTests);
router.get('/history', protect, mtCtrl.getHistory);
router.get('/:id', mtCtrl.getMockTest);
router.post('/:id/start', protect, mtCtrl.startTest);
router.put('/attempts/:attemptId/answer', protect, mtCtrl.saveAnswer);
router.post('/attempts/:attemptId/submit', protect, mtCtrl.submitTest);
router.get('/attempts/:attemptId/report', protect, mtCtrl.getReport);

export default router;
