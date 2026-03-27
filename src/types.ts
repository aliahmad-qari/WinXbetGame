export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  phone?: string;
  name?: string;
  wallet?: string;
  balance: number;
  role: 'user' | 'admin';
  claimedPromos?: number[];
  createdAt: string;
}

export interface Transaction {
  id?: string;
  userId: string;
  type: 'deposit' | 'bet' | 'win' | 'withdraw';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  referenceId?: string;
  createdAt: string;
}

export interface GameHistory {
  id?: string;
  userId: string;
  gameName: string;
  betAmount: number;
  multiplier: number;
  result: 'win' | 'lose';
  winAmount: number;
  createdAt: string;
}

export interface Settings {
  winRatio: number;
}

export type GameType = 'crash' | 'ludo' | 'dice' | 'guess' | 'spin';
