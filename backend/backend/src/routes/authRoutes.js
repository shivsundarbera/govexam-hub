import { Router } from 'express';
import * as authCtrl from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/register', authCtrl.registerValidation, validate, authCtrl.register);
router.post('/login', authCtrl.loginValidation, validate, authCtrl.login);
router.post('/refresh', authCtrl.refresh);
router.get('/me', protect, authCtrl.getMe);
router.put('/profile', protect, authCtrl.updateProfile);

export default router;
