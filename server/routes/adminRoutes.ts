import express from 'express';
import { getPendingTransactions, approveTransaction, rejectTransaction, getAllUsers, updateUserBalance, getAllHistory } from '../controllers/adminController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/transactions/pending', protect, admin, getPendingTransactions);
router.post('/transactions/:id/approve', protect, admin, approveTransaction);
router.post('/transactions/:id/reject', protect, admin, rejectTransaction);

router.get('/users', protect, admin, getAllUsers);
router.post('/users/:id/balance', protect, admin, updateUserBalance);
router.get('/history', protect, admin, getAllHistory);

export default router;
