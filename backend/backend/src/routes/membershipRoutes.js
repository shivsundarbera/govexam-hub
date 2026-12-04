import { Router } from 'express';
import * as membershipCtrl from '../controllers/membershipController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/plans', membershipCtrl.getPlans);
router.get('/me', protect, membershipCtrl.getMyMembership);
router.post('/subscribe', protect, membershipCtrl.subscribe);

export default router;
