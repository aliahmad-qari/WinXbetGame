import express from 'express';
import { playGame, getGameHistory, getLeaderboard } from '../controllers/gameController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/result', protect, playGame);
router.get('/history', protect, getGameHistory);
router.get('/leaderboard', getLeaderboard);

export default router;
