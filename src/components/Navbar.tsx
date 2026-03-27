import { Link, useNavigate } from 'react-router-dom';
import { Wallet, User, LogOut, Shield, Menu, X, Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../lib/utils';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-white/5 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-xl shadow-amber-500/20 group-hover:scale-105 transition-all duration-300">
              <span className="text-zinc-950 font-black text-lg tracking-tighter">EB</span>
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-black text-white tracking-tighter uppercase italic leading-none">ELITE<span className="text-amber-500">BET</span></p>
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.2em] mt-0.5">Premium Gaming</p>
            </div>
          </Link>
          
          {user && (
            <div className="hidden sm:flex items-center bg-zinc-900/50 rounded-2xl px-4 py-2 border border-white/5 shadow-inner">
              <div className="flex flex-col items-start mr-4">
                <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Available Balance</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-white font-mono tracking-tighter">
                    {formatCurrency(profile?.balance || 0)}
                  </span>
                </div>
              </div>
              <Link to="/deposit" className="w-8 h-8 bg-amber-500 rounded-xl flex items-center justify-center text-zinc-950 hover:bg-amber-400 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/20">
                <Plus className="w-5 h-5 stroke-[3]" />
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-8">
            {[
              { label: 'Home', path: '/' },
              { label: 'Leaderboard', path: '/leaderboard' },
              { label: 'Promotions', path: '/promo' },
            ].map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.2em] transition-colors relative group"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-amber-500 transition-all group-hover:w-full" />
              </Link>
            ))}
            
            {profile?.role === 'admin' && (
              <Link to="/admin" className="text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]">
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-amber-500 hover:border-amber-500/50 transition-all group overflow-hidden">
                  <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </Link>
                <button onClick={handleLogout} className="hidden sm:flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-[10px] font-black text-zinc-400 hover:text-white uppercase tracking-[0.2em] transition-colors">Login</Link>
                <Link to="/register" className="bg-white text-zinc-950 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-500 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/5">
                  Join Now
                </Link>
              </div>
            )}

            <button className="md:hidden p-2 text-zinc-400 bg-zinc-900 rounded-xl border border-white/5" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-full left-0 w-full bg-zinc-950 border-b border-zinc-800 p-4 flex flex-col gap-4"
          >
            {user ? (
              <>
                <div className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-amber-500" />
                    <span className="text-amber-500 font-mono font-bold">{formatCurrency(profile?.balance || 0)}</span>
                  </div>
                  <Link to="/deposit" className="bg-amber-500 text-zinc-950 px-4 py-1 rounded-lg text-xs font-bold" onClick={() => setIsMenuOpen(false)}>
                    DEPOSIT
                  </Link>
                </div>
                <Link to="/leaderboard" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>Leaderboard</Link>
                <Link to="/promo" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>Promotions</Link>
                <Link to="/withdraw" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>Withdraw</Link>
                <Link to="/wallet" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>History</Link>
                {profile?.role === 'admin' && <Link to="/admin" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>Admin Panel</Link>}
                <button onClick={handleLogout} className="text-red-500 py-2 text-left">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-zinc-400 py-2" onClick={() => setIsMenuOpen(false)}>Login</Link>
                <Link to="/register" className="bg-amber-500 text-zinc-950 px-4 py-3 rounded-lg text-center font-bold" onClick={() => setIsMenuOpen(false)}>
                  JOIN NOW
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
