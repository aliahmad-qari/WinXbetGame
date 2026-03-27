import mongoose from 'mongoose';

const gameHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  gameName: {
    type: String,
    required: true,
  },
  betAmount: {
    type: Number,
    required: true,
  },
  winAmount: {
    type: Number,
    required: true,
  },
  multiplier: {
    type: Number,
    required: true,
  },
  result: {
    type: String,
    enum: ['win', 'lose'],
    required: true,
  }
}, {
  timestamps: true,
});

const GameHistory = mongoose.model('GameHistory', gameHistorySchema);
export default GameHistory;
