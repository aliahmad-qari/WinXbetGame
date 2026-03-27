import express from 'express';
import { getWalletBalance, requestDeposit, requestWithdrawal, getTransactionHistory, claimPromo } from '../controllers/walletController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/balance', protect, getWalletBalance);
router.post('/deposit', protect, requestDeposit);
router.post('/withdraw', protect, requestWithdrawal);
router.get('/transactions', protect, getTransactionHistory);
router.post('/promo', protect, claimPromo);

export default router;
