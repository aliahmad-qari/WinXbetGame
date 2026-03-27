import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

export const getPendingTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type } = req.query; // 'deposit' or 'withdrawal'
    const filter: any = { status: 'pending' };
    if (type) filter.type = type;

    const transactions = await Transaction.find(filter).populate('user', 'phone balance');
    res.json(transactions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const approveTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      res.status(404).json({ message: 'Transaction not found' });
      return;
    }

    if (transaction.status !== 'pending') {
      res.status(400).json({ message: `Transaction already ${transaction.status}` });
      return;
    }

    const targetUser = await User.findById(transaction.user);
    if (!targetUser) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    transaction.status = 'approved';

    if (transaction.type === 'deposit') {
      targetUser.balance += transaction.amount;
      await targetUser.save();
    }
    // For withdrawal, amount was already deducted when requested

    await transaction.save();
    res.json(transaction);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      res.status(404).json({ message: 'Transaction not found' });
      return;
    }

    if (transaction.status !== 'pending') {
      res.status(400).json({ message: `Transaction already ${transaction.status}` });
      return;
    }

    const targetUser = await User.findById(transaction.user);
    if (!targetUser) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    transaction.status = 'rejected';

    if (transaction.type === 'withdrawal') {
      // Refund the deducted balance
      targetUser.balance += transaction.amount;
      await targetUser.save();
    }

    await transaction.save();
    res.json(transaction);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserBalance = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { balance } = req.body;

  try {
    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.balance = balance;
    await user.save();
    
    res.json({ message: 'Balance updated successfully', user });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

import GameHistory from '../models/GameHistory.js';
export const getAllHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const history = await GameHistory.find({}).populate('user', 'phone').sort({ createdAt: -1 });
    res.json(history);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
