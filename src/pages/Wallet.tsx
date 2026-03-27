import { useState, useEffect, FormEvent, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { Transaction, GameHistory } from '../types';
import { toast } from 'sonner';
import { Wallet as WalletIcon, ArrowDownCircle, ArrowUpCircle, History, Clock, CheckCircle2, XCircle, Loader2, Search, Filter, Calendar, Gamepad2, TrendingUp, TrendingDown, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';

export default function Wallet() {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [method, setMethod] = useState<'jazzcash' | 'easypaisa'>('jazzcash');
  const [type, setType] = useState<'deposit' | 'withdraw'>('deposit');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  
  // Filtering state
  const [activeTab, setActiveTab] = useState<'transactions' | 'games'>('transactions');
  const [txFilter, setTxFilter] = useState<'all' | 'deposit' | 'withdraw' | 'bet' | 'win'>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all');

  useEffect(() => {
    if (user) {
      const loadData = async () => {
        try {
          const [txRes, historyRes] = await Promise.all([
            api.get('/wallet/transactions'),
            api.get('/game/history')
          ]);
          setTransactions(txRes.data);
          setGameHistory(historyRes.data);
        } catch (error) {
          console.error(error);
        } finally {
          setHistoryLoading(false);
        }
      };

      loadData();
      const interval = setInterval(loadData, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchesType = txFilter === 'all' || tx.type === txFilter;
      
      if (dateRange === 'all') return matchesType;
      
      const txDate = new Date(tx.createdAt as string);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - txDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (dateRange === 'today') return matchesType && diffDays <= 1;
      if (dateRange === 'week') return matchesType && diffDays <= 7;
      if (dateRange === 'month') return matchesType && diffDays <= 30;
      
      return matchesType;
    });
  }, [transactions, txFilter, dateRange]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }

    if (type === 'withdraw' && numAmount > (profile?.balance || 0)) {
      toast.error('Insufficient balance for withdrawal.');
      return;
    }

    setLoading(true);
    try {
      if (type === 'deposit') {
        await api.post('/wallet/deposit', {
          amount: numAmount,
          transactionId: referenceId
        });
      } else {
        await api.post('/wallet/withdraw', {
          amount: numAmount
        });
      }
      
      toast.success(type === 'deposit' ? 'Deposit request submitted!' : 'Withdrawal request submitted!');
      setAmount('');
      setReferenceId('');
      
      // Refresh transactions
      const { data } = await api.get('/wallet/transactions');
      setTransactions(data);
    } catch (error: any) {
      console.error('Transaction error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Balance Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full group-hover:bg-amber-500/10 transition-colors" />
            <div className="relative z-10 space-y-4">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center">
                <WalletIcon className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Total Balance</p>
                <h2 className="text-4xl font-black text-white tracking-tighter">{formatCurrency(profile?.balance || 0)}</h2>
              </div>
            </div>
          </div>
          
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Payment Methods</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                <span className="text-sm font-medium text-zinc-400">JazzCash</span>
                <span className="text-xs font-bold text-amber-500">0300-1234567</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                <span className="text-sm font-medium text-zinc-400">EasyPaisa</span>
                <span className="text-xs font-bold text-amber-500">0300-7654321</span>
              </div>
            </div>
            <p className="text-[10px] text-zinc-600 leading-relaxed">
              * Send the amount to the numbers above and submit the transaction ID for approval.
            </p>
          </div>
        </div>

        {/* Transaction Form */}
        <div className="md:col-span-2">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
            <div className="flex border-b border-zinc-800">
              <button 
                onClick={() => setType('deposit')}
                className={cn(
                  "flex-1 py-4 text-sm font-black uppercase tracking-widest transition-colors",
                  type === 'deposit' ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"
                )}
              >
                Deposit
              </button>
              <button 
                onClick={() => setType('withdraw')}
                className={cn(
                  "flex-1 py-4 text-sm font-black uppercase tracking-widest transition-colors",
                  type === 'withdraw' ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"
                )}
              >
                Withdraw
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Amount (PKR)</label>
                  <input
                    type="number"
                    required
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Method</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 px-4 text-white focus:outline-none focus:border-amber-500/50 transition-all"
                  >
                    <option value="jazzcash">JazzCash</option>
                    <option value="easypaisa">EasyPaisa</option>
                  </select>
                </div>
              </div>

              {type === 'deposit' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Transaction ID / Reference</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter TID from SMS"
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 py-4 rounded-xl font-black text-lg transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    {type === 'deposit' ? <ArrowDownCircle className="w-5 h-5" /> : <ArrowUpCircle className="w-5 h-5" />}
                    SUBMIT {type.toUpperCase()} REQUEST
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-amber-500" />
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Activity History</h2>
          </div>
          
          <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1">
            <button 
              onClick={() => setActiveTab('transactions')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'transactions' ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"
              )}
            >
              Transactions
            </button>
            <button 
              onClick={() => setActiveTab('games')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'games' ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"
              )}
            >
              Game History
            </button>
          </div>
        </div>

        {activeTab === 'transactions' ? (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-zinc-500" />
                <select 
                  value={txFilter}
                  onChange={(e) => setTxFilter(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white focus:outline-none"
                >
                  <option value="all">All Types</option>
                  <option value="deposit">Deposits</option>
                  <option value="withdraw">Withdrawals</option>
                  <option value="bet">Bets</option>
                  <option value="win">Wins</option>
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-zinc-500" />
                <select 
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white focus:outline-none"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/50 border-b border-zinc-800">
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Type</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Date</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    <AnimatePresence mode="popLayout">
                      {historyLoading ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                            Loading history...
                          </td>
                        </tr>
                      ) : filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">No transactions found.</td>
                        </tr>
                      ) : (
                        filteredTransactions.map((tx) => (
                          <motion.tr
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            key={tx.id}
                            className="hover:bg-zinc-800/30 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-8 h-8 rounded-lg flex items-center justify-center",
                                  tx.type === 'deposit' && "bg-green-500/10 text-green-500",
                                  tx.type === 'withdraw' && "bg-red-500/10 text-red-500",
                                  tx.type === 'bet' && "bg-zinc-800 text-zinc-400",
                                  tx.type === 'win' && "bg-amber-500/10 text-amber-500"
                                )}>
                                  {tx.type === 'deposit' && <ArrowDownCircle className="w-4 h-4" />}
                                  {tx.type === 'withdraw' && <ArrowUpCircle className="w-4 h-4" />}
                                  {tx.type === 'bet' && <Gamepad2 className="w-4 h-4" />}
                                  {tx.type === 'win' && <Trophy className="w-4 h-4" />}
                                </div>
                                <span className={cn(
                                  "text-[10px] font-black uppercase tracking-widest",
                                  tx.type === 'deposit' || tx.type === 'win' ? "text-green-500" : "text-red-500"
                                )}>
                                  {tx.type}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-white">
                              {tx.type === 'withdraw' || tx.type === 'bet' ? '-' : '+'}{formatCurrency(tx.amount)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {tx.status === 'pending' && <Clock className="w-4 h-4 text-amber-500" />}
                                {tx.status === 'approved' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                                {tx.status === 'rejected' && <XCircle className="w-4 h-4 text-red-500" />}
                                <span className={cn(
                                  "text-[10px] font-black uppercase tracking-widest",
                                  tx.status === 'pending' && "text-amber-500",
                                  tx.status === 'approved' && "text-green-500",
                                  tx.status === 'rejected' && "text-red-500"
                                )}>
                                  {tx.status}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-zinc-500 font-medium">
                              {new Date(tx.createdAt as string).toLocaleDateString()}
                              <span className="block text-[10px] text-zinc-700">{new Date(tx.createdAt as string).toLocaleTimeString()}</span>
                            </td>
                            <td className="px-6 py-4 text-xs text-zinc-600 font-mono">
                              {tx.referenceId || '-'}
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Game Stats Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
                <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block mb-1">Total Games</span>
                <span className="text-xl font-black text-white">{gameHistory.length}</span>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
                <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block mb-1">Total Wins</span>
                <span className="text-xl font-black text-green-500">{gameHistory.filter(g => g.result === 'win').length}</span>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
                <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block mb-1">Total Wagered</span>
                <span className="text-xl font-black text-amber-500">{formatCurrency(gameHistory.reduce((acc, g) => acc + g.betAmount, 0))}</span>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
                <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block mb-1">Net Profit</span>
                <span className={cn(
                  "text-xl font-black",
                  gameHistory.reduce((acc, g) => acc + (g.result === 'win' ? g.winAmount - g.betAmount : -g.betAmount), 0) >= 0 ? "text-green-500" : "text-red-500"
                )}>
                  {formatCurrency(gameHistory.reduce((acc, g) => acc + (g.result === 'win' ? g.winAmount - g.betAmount : -g.betAmount), 0))}
                </span>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/50 border-b border-zinc-800">
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Game</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Bet</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Multiplier</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Result</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Win Amount</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {gameHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">No game history found.</td>
                      </tr>
                    ) : (
                      gameHistory.map((game) => (
                        <tr key={game.id} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-400">
                                <Gamepad2 className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-bold text-white uppercase tracking-tight">{game.gameName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-sm text-zinc-400">
                            {formatCurrency(game.betAmount)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-black text-amber-500">{game.multiplier}x</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {game.result === 'win' ? (
                                <TrendingUp className="w-4 h-4 text-green-500" />
                              ) : (
                                <TrendingDown className="w-4 h-4 text-red-500" />
                              )}
                              <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest",
                                game.result === 'win' ? "text-green-500" : "text-red-500"
                              )}>
                                {game.result}
                              </span>
                            </div>
                          </td>
                          <td className={cn(
                            "px-6 py-4 font-mono font-bold",
                            game.result === 'win' ? "text-green-500" : "text-zinc-600"
                          )}>
                            {game.result === 'win' ? '+' : ''}{formatCurrency(game.winAmount)}
                          </td>
                          <td className="px-6 py-4 text-xs text-zinc-500">
                            {new Date(game.createdAt as string).toLocaleDateString()}
                            <span className="block text-[10px] text-zinc-700">{new Date(game.createdAt as string).toLocaleTimeString()}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
