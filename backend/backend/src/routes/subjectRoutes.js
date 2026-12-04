import { Router } from 'express';
import * as examCtrl from '../controllers/examController.js';

const router = Router();

router.get('/:id/topics', examCtrl.getTopics);
router.post('/', examCtrl.createSubject);

export default router;
