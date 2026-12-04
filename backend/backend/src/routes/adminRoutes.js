import { Router } from 'express';
import * as dashCtrl from '../controllers/dashboardController.js';
import * as qCtrl from '../controllers/questionController.js';
import * as mtCtrl from '../controllers/mockTestController.js';
import * as examCtrl from '../controllers/examController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin', 'moderator'));

router.get('/analytics/overview', dashCtrl.getAdminOverview);
router.get('/analytics/questions', dashCtrl.getQuestionStats);
router.get('/users', dashCtrl.getUsers);
router.put('/users/:id/role', dashCtrl.updateUserRole);
router.put('/users/:id/status', dashCtrl.updateUserStatus);

router.post('/questions', qCtrl.createQuestion);
router.put('/questions/:id', qCtrl.updateQuestion);
router.delete('/questions/:id', qCtrl.deleteQuestion);
router.post('/solutions', qCtrl.upsertSolution);

router.post('/mock-tests', mtCtrl.createMockTest);
router.put('/mock-tests/:id', mtCtrl.updateMockTest);

router.post('/exams', examCtrl.createExam);
router.post('/subjects', examCtrl.createSubject);
router.post('/topics', examCtrl.createTopic);

router.get('/questions', dashCtrl.getAdminQuestions);
router.post('/questions/publish', dashCtrl.publishQuestions);

router.get('/mock-tests', dashCtrl.getAdminMockTests);
router.delete('/mock-tests/:id', dashCtrl.deleteMockTest);

router.post('/papers/upload', dashCtrl.upload.single('pdf'), dashCtrl.uploadPaper);
router.get('/papers', dashCtrl.getPapers);
router.post('/papers/:id/parse', dashCtrl.parsePaper);
router.delete('/papers/:id', dashCtrl.deletePaper);

export default router;
