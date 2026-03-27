import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import GameHistory from '../models/GameHistory.js';

export const playGame = async (req: AuthRequest, res: Response): Promise<void> => {
  const { gameName, betAmount, winRatio = 0.3 } = req.body;

  if (!gameName || betAmount === undefined || betAmount <= 0) {
    res.status(400).json({ message: 'Valid gameName and betAmount are required' });
    return;
  }

  try {
    const user = await User.findById(req.user._id);

    if (!user || user.balance < betAmount) {
      res.status(400).json({ message: 'Insufficient balance' });
      return;
    }

    // Deduct bet from balance
    user.balance -= betAmount;
    await user.save();

    // Log the bet transaction
    await Transaction.create({
      user: user._id,
      type: 'bet',
      amount: betAmount,
      status: 'completed'
    });

    // Game logic
    const isWin = Math.random() < winRatio;
    
    let multiplier = 0;
    if (isWin) {
      switch (gameName) {
        case 'crash':
          multiplier = Math.random() * 5 + 1.1; // 1.1x to 6.1x
          break;
        case 'dice':
          multiplier = 2;
          break;
        case 'guess':
          multiplier = 9;
          break;
        case 'spin':
          const options = [1.5, 2, 5, 10];
          multiplier = options[Math.floor(Math.random() * options.length)];
          break;
        case 'ludo':
          multiplier = 2;
          break;
        default:
          multiplier = 2;
      }
    }

    const finalMultiplier = isWin ? parseFloat(multiplier.toFixed(2)) : 0;
    const winAmount = isWin ? parseFloat((betAmount * finalMultiplier).toFixed(2)) : 0;

    // If win, add winAmount to balance
    if (isWin && winAmount > 0) {
      user.balance += winAmount;
      await user.save();

      // Log the win transaction
      await Transaction.create({
        user: user._id,
        type: 'win',
        amount: winAmount,
        status: 'completed'
      });
    }

    // Record game history
    await GameHistory.create({
      user: user._id,
      gameName,
      betAmount,
      winAmount,
      multiplier: finalMultiplier,
      result: isWin ? 'win' : 'lose'
    });

    res.json({
      result: isWin ? 'win' : 'lose',
      multiplier: finalMultiplier,
      winAmount,
      balance: user.balance
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getGameHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const history = await GameHistory.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const leaderboard = await GameHistory.aggregate([
      {
        $group: {
          _id: '$user',
          totalWinnings: {
            $sum: { $cond: [{ $eq: ['$result', 'win'] }, '$winAmount', 0] }
          },
          totalGames: { $sum: 1 },
          biggestWin: { $max: '$winAmount' }
        }
      },
      { $sort: { totalWinnings: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $project: {
          uid: '$_id',
          displayName: { $arrayElemAt: ['$user.phone', 0] },
          totalWinnings: 1,
          totalGames: 1,
          biggestWin: 1
        }
      }
    ]);

    const formatted = leaderboard.map(entry => ({
      ...entry,
      displayName: entry.displayName ? entry.displayName.substring(0, 4) + '***' : 'Anonymous'
    }));

    res.json(formatted);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
