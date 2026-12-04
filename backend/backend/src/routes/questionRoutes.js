import { Router } from 'express';
import * as qCtrl from '../controllers/questionController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', qCtrl.getQuestions);
router.get('/search', qCtrl.searchQuestions);
router.get('/favorites', protect, qCtrl.getFavorites);
router.get('/:id', qCtrl.getQuestion);
router.get('/:id/solution', optionalAuth, qCtrl.getSolution);
router.post('/:id/favorite', protect, qCtrl.toggleFavorite);

export default router;
