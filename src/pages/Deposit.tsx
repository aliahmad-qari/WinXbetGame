import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { Transaction } from '../types';
import { toast } from 'sonner';
import { ArrowDownCircle, Clock, CheckCircle2, XCircle, Loader2, CreditCard, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';

export default function Deposit() {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [method, setMethod] = useState<'jazzcash' | 'easypaisa'>('jazzcash');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const loadTransactions = async () => {
        try {
          const { data } = await api.get('/wallet/transactions');
          setTransactions(data.filter((t: Transaction) => t.type === 'deposit'));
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
    if (!user) return;
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/wallet/deposit', {
        amount: numAmount,
        transactionId: referenceId
      });
      
      toast.success('Deposit request submitted!');
      setAmount('');
      setReferenceId('');
      
      // refresh
      const { data } = await api.get('/wallet/transactions');
      setTransactions(data.filter((t: Transaction) => t.type === 'deposit'));
    } catch (error: any) {
      console.error('Deposit error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Deposit Funds</h1>
        <p className="text-zinc-500 text-sm">Add balance to your account to start playing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-amber-500" />
              Payment Methods
            </h4>
            <div className="space-y-3">
              <button 
                onClick={() => setMethod('jazzcash')}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                  method === 'jazzcash' ? "bg-amber-500/10 border-amber-500 text-amber-500" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                <span className="text-sm font-bold">JazzCash</span>
                <span className="text-xs font-mono">0300-1234567</span>
              </button>
              <button 
                onClick={() => setMethod('easypaisa')}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                  method === 'easypaisa' ? "bg-amber-500/10 border-amber-500 text-amber-500" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                <span className="text-sm font-bold">EasyPaisa</span>
                <span className="text-xs font-mono">0300-7654321</span>
              </button>
            </div>
            <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl">
              <p className="text-[10px] text-amber-500/80 leading-relaxed font-medium">
                * Send the exact amount to the selected number above and paste the Transaction ID (TID) from the SMS below.
              </p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Amount (PKR)</label>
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
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-1">Transaction ID</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter TID from SMS"
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-4 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-amber-500 transition-all text-lg font-mono"
                  />
                  <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <p className="text-[9px] text-zinc-500 leading-relaxed font-medium uppercase tracking-wider">
                      TID is the unique number in your SMS receipt.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 py-5 rounded-xl font-black text-xl transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    <ArrowDownCircle className="w-6 h-6" />
                    CONFIRM DEPOSIT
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
          Recent Deposits
        </h2>
        
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/50 border-b border-zinc-800">
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">TID</th>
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
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 font-medium">No deposit history found.</td>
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
