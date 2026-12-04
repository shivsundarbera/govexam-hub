import { Router } from 'express';
import * as qbCtrl from '../controllers/questionBankController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/stats', qbCtrl.getBankStats);
router.get('/topics', qbCtrl.getTopicBank);
router.get('/daily-quiz', optionalAuth, qbCtrl.getDailyQuiz);
router.get('/resources', qbCtrl.getResources);
router.get('/papers', qbCtrl.getPapers);
router.get('/revision', protect, qbCtrl.getRevisionList);

router.post('/sync', protect, authorize('admin'), qbCtrl.triggerSync);
router.get('/sync/jobs', protect, authorize('admin'), qbCtrl.getSyncJobs);
router.post('/resources', protect, authorize('admin'), qbCtrl.createResource);
router.put('/resources/:id', protect, authorize('admin'), qbCtrl.updateResource);

export default router;
