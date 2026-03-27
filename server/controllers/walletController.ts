import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

export const getWalletBalance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ balance: user.balance });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const requestDeposit = async (req: AuthRequest, res: Response): Promise<void> => {
  const { amount, transactionId } = req.body;

  if (!amount || amount <= 0 || !transactionId) {
    res.status(400).json({ message: 'Valid amount and transactionId are required' });
    return;
  }

  try {
    const transaction = await Transaction.create({
      user: req.user._id,
      type: 'deposit',
      amount,
      status: 'pending',
      transactionId,
    });

    res.status(201).json(transaction);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const requestWithdrawal = async (req: AuthRequest, res: Response): Promise<void> => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    res.status(400).json({ message: 'Valid amount is required' });
    return;
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user || user.balance < amount) {
      res.status(400).json({ message: 'Insufficient balance' });
      return;
    }

    // Deduct balance immediately to prevent double spending
    user.balance -= amount;
    await user.save();

    const transaction = await Transaction.create({
      user: req.user._id,
      type: 'withdrawal',
      amount,
      status: 'pending',
    });

    res.status(201).json({
      transaction,
      newBalance: user.balance
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getTransactionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const claimPromo = async (req: AuthRequest, res: Response): Promise<void> => {
  const { promoId, bonus } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const u = user as any;

    if (u.claimedPromos && u.claimedPromos.includes(promoId)) {
      res.status(400).json({ message: 'Promotion already claimed' });
      return;
    }

    u.balance += bonus;
    u.claimedPromos = [...(u.claimedPromos || []), promoId];
    await u.save();

    res.json({ message: 'Promo claimed successfully', balance: u.balance });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
