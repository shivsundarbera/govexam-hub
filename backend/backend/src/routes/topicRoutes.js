import { Router } from 'express';
import * as examCtrl from '../controllers/examController.js';

const router = Router();

router.post('/', examCtrl.createTopic);

export default router;
