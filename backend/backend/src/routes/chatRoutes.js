import { Router } from 'express';
import * as chatCtrl from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/conversations', chatCtrl.getConversations);
router.post('/conversations', chatCtrl.createConversation);
router.get('/conversations/:id', chatCtrl.getConversation);
router.post('/conversations/:id/messages', chatCtrl.sendMessage);
router.delete('/conversations/:id', chatCtrl.deleteConversation);
router.post('/generate-quiz', chatCtrl.generateQuiz);
router.post('/study-plan', chatCtrl.generateStudyPlan);

export default router;
