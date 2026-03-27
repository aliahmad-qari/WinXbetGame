import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { Transaction } from '../types';
import { toast } from 'sonner';
import { ArrowUpCircle, Clock, CheckCircle2, XCircle, Loader2, Wallet, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';

export default function Withdraw() {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'jazzcash' | 'easypaisa'>('jazzcash');
  const [accountNumber, setAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const loadTransactions = async () => {
        try {
          const { data } = await api.get('/wallet/transactions');
          setTransactions(data.filter((t: Transaction) => t.type === 'withdraw'));
        } catch (error) {
          console.error(error);
        } finally {
          setHistoryLoading(false);
        }
      };

      loadTransactions();
      const interval = setInterval(loadTransactions, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }

    if (numAmount > profile.balance) {
      toast.error('Insufficient balance for withdrawal.');
      return;
    }

    if (numAmount < 500) {
      toast.error('Minimum withdrawal amount is 500 PKR.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/wallet/withdraw', {
        amount: numAmount
      });
      
      toast.success('Withdrawal request submitted!');
      setAmount('');
      setAccountNumber('');
      
      // Refresh
      const { data } = await api.get('/wallet/transactions');
      setTransactions(data.filter((t: Transaction) => t.type === 'withdraw'));
    } catch (error: any) {
      console.error('Withdrawal error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Withdraw Funds</h1>
        <p className="text-zinc-500 text-sm">Cash out your winnings to your mobile wallet</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full group-hover:bg-amber-500/10 transition-colors" />
            <div className="relative z-10 space-y-4">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Available Balance</p>
                <h2 className="text-4xl font-black text-white tracking-tighter">{formatCurrency(profile?.balance || 0)}</h2>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Withdrawal Method</h4>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setMethod('jazzcash')}
                className={cn(
                  "p-4 rounded-xl border transition-all text-center",
                  method === 'jazzcash' ? "bg-amber-500/10 border-amber-500 text-amber-500" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                <span className="text-sm font-bold">JazzCash</span>
              </button>
              <button 
                onClick={() => setMethod('easypaisa')}
                className={cn(
                  "p-4 rounded-xl border transition-all text-center",
                  method === 'easypaisa' ? "bg-amber-500/10 border-amber-500 text-amber-500" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                <span className="text-sm font-bold">EasyPaisa</span>
              </button>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Withdraw Amount</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      placeholder="Min: 500"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-4 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-amber-500 transition-all text-lg font-bold"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 font-bold text-xs">PKR</div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {['500', '1000', '2000', '5000', '10000', '25000', '50000', '100000'].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmount(val)}
                        className={cn(
                          "py-2.5 rounded-xl text-[10px] font-black border transition-all shadow-sm",
                          amount === val 
                            ? "bg-amber-500 border-amber-500 text-zinc-950 shadow-amber-500/20" 
                            : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                        )}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Account Number</label>
                  <input
                    type="text"
                    required
                    placeholder="03xx-xxxxxxx"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-4 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-amber-500 transition-all text-lg font-mono"
                  />
                  <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <p className="text-[9px] text-zinc-500 leading-relaxed font-medium uppercase tracking-wider">
                      Ensure your account number is correct to avoid delays.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 py-5 rounded-xl font-black text-xl transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    <ArrowUpCircle className="w-6 h-6" />
                    REQUEST WITHDRAWAL
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-black text-white tracking-tighter uppercase italic flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-amber-500" />
          Recent Withdrawals
        </h2>
        
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/50 border-b border-zinc-800">
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                <AnimatePresence mode="popLayout">
                  {historyLoading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                        Loading history...
                      </td>
                    </tr>
                  ) : transactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 font-medium">No withdrawal history found.</td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <motion.tr
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        key={tx.id}
                        className="hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-zinc-400">
                          {new Date(tx.createdAt as string).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-white">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {tx.status === 'pending' && <Clock className="w-4 h-4 text-amber-500" />}
                            {tx.status === 'approved' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                            {tx.status === 'rejected' && <XCircle className="w-4 h-4 text-red-500" />}
                            <span className={cn(
                              "text-xs font-bold uppercase tracking-tighter",
                              tx.status === 'pending' && "text-amber-500",
                              tx.status === 'approved' && "text-green-500",
                              tx.status === 'rejected' && "text-red-500"
                            )}>
                              {tx.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-600 font-mono">
                          {tx.referenceId}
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
    </div>
  );
}
