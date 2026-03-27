import { useState, useEffect, FormEvent } from 'react';
import api from '../lib/api';
import { Transaction, UserProfile, Settings, GameHistory } from '../types';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'sonner';
import { Shield, Users, CreditCard, Settings as SettingsIcon, Check, X, TrendingUp, Search, Edit2, Gamepad2, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';

export default function AdminPanel() {
  const { user, profile, loading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [gameHistory, setGameHistory] = useState<any[]>([]);
  const [settings, setSettings] = useState<Settings>({ winRatio: 0.3 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'transactions' | 'users' | 'settings' | 'history'>('transactions');
  
  // Search and Edit state
  const [userSearch, setUserSearch] = useState('');
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [newBalance, setNewBalance] = useState('');

  useEffect(() => {
    // Basic UI guard
    if (profile?.role !== 'admin') return;

    const loadData = async () => {
      try {
        const [usersRes, txsRes, historyRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/transactions/pending'),
          api.get('/admin/history')
        ]);
        setUsers(usersRes.data);
        setTransactions(txsRes.data);
        setGameHistory(historyRes.data);
        
        // keep local settings
        setSettings({ winRatio: 0.3 });
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [profile, user, authLoading]);

  const handleApprove = async (tx: any) => {
    const txId = tx._id || tx.id;
    if (!txId) return;
    try {
      await api.post(`/admin/transactions/${txId}/approve`);
      toast.success('Transaction approved!');
      setTransactions(transactions.filter(t => (t._id || t.id) !== txId));
    } catch (error) {
      console.error('Approve error:', error);
      toast.error('Failed to approve transaction.');
    }
  };

  const handleReject = async (tx: any) => {
    const txId = tx._id || tx.id;
    if (!txId) return;
    try {
      await api.post(`/admin/transactions/${txId}/reject`);
      toast.success('Transaction rejected.');
      setTransactions(transactions.filter(t => (t._id || t.id) !== txId));
    } catch (error) {
      console.error('Reject error:', error);
      toast.error('Failed to reject transaction.');
    }
  };

  const handleUpdateBalance = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    try {
      await api.post(`/admin/users/${editingUser._id || editingUser.uid}/balance`, {
        balance: parseFloat(newBalance)
      });
      toast.success('User balance updated!');
      setUsers(users.map(u => (u._id || u.uid) === (editingUser._id || editingUser.uid) ? { ...u, balance: parseFloat(newBalance) } : u));
      setEditingUser(null);
    } catch (error) {
      toast.error('Failed to update balance.');
    }
  };

  const handleUpdateWinRatio = async (e: FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('global_settings', JSON.stringify(settings));
      toast.success('Win ratio updated!');
    } catch (error) {
      console.error('Update settings error:', error);
      toast.error('Failed to update settings.');
    }
  };

  const filteredUsers = users.filter(u => 
    u.phone.includes(userSearch) || u.uid.includes(userSearch)
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-amber-500" />
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Admin<span className="text-amber-500">Panel</span></h1>
        </div>
        
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1 overflow-x-auto">
          {[
            { id: 'transactions', label: 'Requests', icon: CreditCard },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'history', label: 'Game History', icon: History }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 whitespace-nowrap",
                activeTab === tab.id ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"
              )}
            >
              <tab.icon className="w-3 h-3" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'transactions' && (
          <motion.div
            key="transactions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Pending Requests</h2>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/50 border-b border-zinc-800">
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">User</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Type</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Reference</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {transactions.filter(tx => tx.status === 'pending').map((tx) => (
                      <tr key={tx._id || tx.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-white">{tx.user?.phone || 'Unknown'}</div>
                          <div className="text-[10px] text-zinc-600 font-mono">{tx.user?._id || tx.userId}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest",
                            tx.type === 'deposit' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                          )}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-white">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-600 font-mono">
                          {tx.transactionId || tx.referenceId || '-'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleApprove(tx)}
                              className="w-8 h-8 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-zinc-950 rounded-lg flex items-center justify-center transition-all"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleReject(tx)}
                              className="w-8 h-8 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-zinc-950 rounded-lg flex items-center justify-center transition-all"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {transactions.filter(tx => tx.status === 'pending').length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">No pending transactions.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-amber-500" />
                <h2 className="text-2xl font-black text-white tracking-tighter uppercase">User Management</h2>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input 
                  type="text"
                  placeholder="Search by phone or UID..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500/50 w-full sm:w-64"
                />
              </div>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/50 border-b border-zinc-800">
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Phone</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Role</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Balance</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Joined</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {filteredUsers.map((u) => (
                      <tr key={u._id || u.uid} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-white">{u.phone}</div>
                          <div className="text-[10px] text-zinc-600 font-mono">{u._id || u.uid}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest",
                            u.role === 'admin' ? "bg-amber-500/10 text-amber-500" : "bg-zinc-800 text-zinc-500"
                          )}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-white">
                          {formatCurrency(u.balance)}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-400">
                          {new Date(u.createdAt as string).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => {
                              setEditingUser(u);
                              setNewBalance(u.balance.toString());
                            }}
                            className="p-2 hover:bg-amber-500/10 text-zinc-500 hover:text-amber-500 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Edit Balance Modal */}
            <AnimatePresence>
              {editingUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] w-full max-w-md shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Edit User Balance</h3>
                      <button onClick={() => setEditingUser(null)} className="text-zinc-500 hover:text-white">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    
                    <form onSubmit={handleUpdateBalance} className="space-y-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">User Phone</label>
                        <div className="bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-zinc-400 font-bold">
                          {editingUser.phone}
                        </div>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">New Balance (PKR)</label>
                        <input 
                          type="number"
                          value={newBalance}
                          onChange={(e) => setNewBalance(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-white font-mono focus:outline-none focus:border-amber-500/50"
                        />
                      </div>
                      
                      <button 
                        type="submit"
                        className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 py-4 rounded-xl font-black uppercase tracking-widest transition-all"
                      >
                        Update Balance
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              <Gamepad2 className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Global Game History</h2>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/50 border-b border-zinc-800">
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">User</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Game</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Bet</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Result</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Win</th>
                      <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {gameHistory.map((game) => (
                      <tr key={game._id || game.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-xs font-bold text-white">{game.user?.phone || 'Unknown'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-black text-amber-500 uppercase">{game.gameName}</span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-zinc-400">
                          {formatCurrency(game.betAmount)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest",
                            game.result === 'win' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                          )}>
                            {game.result}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-white text-xs">
                          {formatCurrency(game.winAmount)}
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-500">
                          {new Date(game.createdAt as string).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6 max-w-xl"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Global Settings</h2>
            </div>
            
            <form onSubmit={handleUpdateWinRatio} className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Win/Loss Ratio</label>
                  <span className="text-amber-500 font-black">{(settings.winRatio * 100).toFixed(0)}% Win</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.winRatio}
                  onChange={(e) => setSettings({ ...settings, winRatio: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                  <span>House Edge Max</span>
                  <span>Balanced</span>
                  <span>Player Edge Max</span>
                </div>
              </div>
              
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex gap-4">
                <TrendingUp className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Adjusting the win ratio affects the probability of players winning in all games. 
                  A ratio of 0.3 means players have a 30% chance of winning.
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 py-4 rounded-xl font-black text-lg transition-all"
              >
                SAVE SETTINGS
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
