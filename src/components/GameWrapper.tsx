import { useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { toast } from 'sonner';
import { Wallet, ChevronLeft, Info, Users, Zap, Trophy, ShieldCheck, HelpCircle, X, Coins } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { GAME_RULES } from '../constants/gameRules';

interface GameWrapperProps {
  gameName: string;
  title: string;
  children: (props: { 
    isDemo: boolean; 
    betAmount: number; 
    setBetAmount: (amount: number) => void;
    onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
  }) => ReactNode;
}

export default function GameWrapper({ gameName, title, children }: GameWrapperProps) {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [isDemo, setIsDemo] = useState(false);
  const [betAmount, setBetAmount] = useState('100');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const rules = GAME_RULES[gameName];

  const betOptions = ['50', '100', '500', '1K', '2K', '5K', '10K', '50K'];
  const parseBet = (val: string) => {
    if (val.endsWith('K')) return parseFloat(val.replace('K', '')) * 1000;
    return parseFloat(val);
  };

  const handleResult = async (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => {
    if (isDemo || !user || !profile) {
      if (result.result === 'win') {
        toast.success(`Demo Win! You would have won ${formatCurrency(result.winAmount)}`);
      } else {
        toast.error('Demo Loss! Better luck next time.');
      }
      setIsPlaying(false);
      return;
    }

    try {
      const { data } = await api.post('/game/result', {
        gameName,
        betAmount: parseFloat(betAmount),
        multiplier: result.multiplier,
        isWin: result.result === 'win'
      });

      if (result.result === 'win') {
        toast.success(`YOU WON ${formatCurrency(result.winAmount)}!`, {
          description: `Multiplier: ${result.multiplier}x`,
          duration: 5000
        });
      } else {
        toast.error(`YOU LOST ${formatCurrency(parseFloat(betAmount))}`, {
          description: 'Better luck next time!',
        });
      }
      
      if (refreshProfile) refreshProfile();

    } catch (error: any) {
      console.error('Game result error:', error);
      toast.error(error.response?.data?.message || 'Failed to finish game.');
    } finally {
      setIsPlaying(false);
    }
  };

  const startGame = async (demo: boolean) => {
    if (!demo && !user) {
      toast.error('Please login to play with real money.');
      navigate('/login');
      return;
    }

    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid bet amount.');
      return;
    }

    if (!demo && amount > (profile?.balance || 0)) {
      toast.error('Insufficient balance.');
      return;
    }

    setIsDemo(demo);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-[#0a1a0a] flex flex-col">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 bg-[#0a1a0a]/80 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-black text-white tracking-tight uppercase">{title}</h1>
            <button 
              onClick={() => setIsRulesOpen(true)}
              className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-zinc-500 hover:text-amber-500 transition-all"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Wallet</span>
          <div className="flex items-center gap-2 text-amber-500 font-black">
            <span className="text-xs">PKR</span>
            <span className="text-sm">{formatCurrency(profile?.balance || 0).replace('PKR ', '')}</span>
          </div>
        </div>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {isRulesOpen && rules && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                    <HelpCircle className="w-6 h-6 text-zinc-950" />
                  </div>
                  <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">{rules.title}</h2>
                </div>
                <button 
                  onClick={() => setIsRulesOpen(false)}
                  className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-500 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <section className="space-y-3">
                  <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    How to Play
                  </h3>
                  <ul className="space-y-2">
                    {rules.rules.map((rule, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-zinc-400 text-xs leading-relaxed">
                        <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        {rule}
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-3">
                  <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Coins className="w-3.5 h-3.5" />
                    Betting Options
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {rules.bettingOptions.map((opt, i) => (
                      <div key={i} className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-400 text-[10px] font-medium">
                        {opt}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Trophy className="w-3.5 h-3.5" />
                    Payout Structure
                  </h3>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 space-y-2">
                    {rules.payouts.map((payout, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-500 font-bold uppercase tracking-widest text-[9px]">{payout.split(':')[0]}</span>
                        <span className="text-white font-black italic">{payout.split(':')[1]}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
                <button 
                  onClick={() => setIsRulesOpen(false)}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs transition-all"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        <div className="max-w-md mx-auto space-y-6">
          {/* Game Area */}
          <div className="bg-[#1a2a1a] border border-white/5 rounded-[2rem] aspect-[4/5] relative overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.05),transparent_70%)] pointer-events-none" />
            
            {children({ 
              isDemo, 
              betAmount: parseFloat(betAmount), 
              setBetAmount: (val: number) => setBetAmount(val.toString()),
              onResult: handleResult,
              isPlaying,
              setIsPlaying
            })}
          </div>

          {/* Bet Controls */}
          <div className="bg-[#1a2a1a] border border-white/5 p-6 rounded-[2rem] space-y-6 shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em]">Bet Amount</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Min: 50</span>
                  <div className="w-1 h-1 rounded-full bg-zinc-800" />
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Max: 100K</span>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 font-black text-xs">PKR</div>
                <input
                  type="number"
                  disabled={isPlaying}
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  className="w-full bg-[#0a1a0a] border border-white/5 group-hover:border-amber-500/30 focus:border-amber-500 rounded-2xl py-5 pl-12 pr-4 text-white font-black text-xl transition-all outline-none"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                  <button 
                    disabled={isPlaying}
                    onClick={() => setBetAmount((prev) => (Math.max(50, (parseFloat(prev) || 0) / 2)).toString())}
                    className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-colors text-[10px] font-black uppercase"
                  >
                    1/2
                  </button>
                  <button 
                    disabled={isPlaying}
                    onClick={() => setBetAmount((prev) => (Math.min(100000, (parseFloat(prev) || 0) * 2)).toString())}
                    className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-colors text-[10px] font-black uppercase"
                  >
                    x2
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {['100', '500', '1000', '1500', '2000', '5K', '10K', '50K'].map(val => (
                  <button 
                    key={val}
                    disabled={isPlaying}
                    onClick={() => setBetAmount(parseBet(val).toString())}
                    className={cn(
                      "bg-[#0a1a0a] border border-white/5 hover:border-amber-500/50 py-3 rounded-xl text-[10px] font-black transition-all",
                      betAmount === parseBet(val).toString() ? "bg-amber-500 text-zinc-950 border-amber-500" : "text-zinc-500"
                    )}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#0a1a0a]/50 p-4 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-amber-500">
                <Info className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">Demo mode hamesha available hai.</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">
                Login ke baghair bhi game open aur play hogi; real balance ke sath play karne ke liye login zaroori hai.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => startGame(true)}
                disabled={isPlaying}
                className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-white/5"
              >
                Start Demo
              </button>
              <button
                onClick={() => startGame(false)}
                disabled={isPlaying}
                className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-500/20 transition-all"
              >
                Start Real
              </button>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-[#1a2a1a] border border-white/5 p-6 rounded-[2rem] space-y-4 shadow-xl">
            <div className="grid grid-cols-2 gap-y-3">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Players Online</span>
                <span className="text-sm font-black text-white">1,402</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Min Multiplier</span>
                <span className="text-sm font-black text-white">1.2x</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Max Multiplier</span>
                <span className="text-sm font-black text-amber-500">10x</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Play Access</span>
                <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Demo + Real Bet</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <p className="text-[10px] text-zinc-500 leading-relaxed font-medium italic">
                Demo بغیر login chalegi. Real bet ke liye login aur balance chahiye. Admin controls backend se connected hain.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
