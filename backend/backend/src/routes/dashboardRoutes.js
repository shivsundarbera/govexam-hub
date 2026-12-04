import { Router } from 'express';
import * as dashCtrl from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/stats', dashCtrl.getDashboardStats);
router.get('/progress', dashCtrl.getProgress);
router.get('/recommendations', dashCtrl.getRecommendations);

export default router;
