import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, TrendingUp, History, Wallet, Play, Pause, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency, cn } from '../../lib/utils';

interface CrashGameProps {
  isDemo: boolean;
  betAmount: number;
  setBetAmount: (amount: number) => void;
  onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

interface SessionBet {
  id: string;
  amount: number;
  multiplier: number;
  outcome: 'win' | 'lose';
  winAmount: number;
  timestamp: string;
}

export default function CrashGame({ isDemo, betAmount, setBetAmount, onResult, isPlaying, setIsPlaying }: CrashGameProps) {
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameState, setGameState] = useState<'idle' | 'running' | 'crashed'>('idle');
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [cashOutMultiplier, setCashOutMultiplier] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [sessionBets, setSessionBets] = useState<SessionBet[]>([]);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  
  const multiplierRef = useRef(1.00);
  const gameLoopRef = useRef<number | null>(null);
  const crashPointRef = useRef(0);

  const startNewGame = () => {
    setGameState('running');
    setHasCashedOut(false);
    setCashOutMultiplier(0);
    setMultiplier(1.00);
    multiplierRef.current = 1.00;
    
    // Generate crash point using a weighted random
    const r = Math.random();
    if (r < 0.01) {
      crashPointRef.current = 1.00;
    } else {
      crashPointRef.current = Math.max(1.00, 0.99 / (1 - Math.random()));
    }

    const startTime = Date.now();
    
    const update = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const newMultiplier = Math.pow(1.06, elapsed * 10);
      
      if (newMultiplier >= crashPointRef.current) {
        setGameState('crashed');
        const finalCrash = crashPointRef.current;
        setHistory(prev => [finalCrash, ...prev].slice(0, 10));
        
        if (!hasCashedOut) {
          const newBet: SessionBet = {
            id: Date.now().toString(),
            amount: betAmount,
            multiplier: 0,
            outcome: 'lose',
            winAmount: 0,
            timestamp: new Date().toLocaleTimeString()
          };
          setSessionBets(prev => [newBet, ...prev]);
          onResult({ result: 'lose', multiplier: 0, winAmount: 0 });
        }
        
        if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
        return;
      }

      setMultiplier(newMultiplier);
      multiplierRef.current = newMultiplier;
      gameLoopRef.current = requestAnimationFrame(update);
    };

    gameLoopRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (isPlaying && gameState === 'idle') {
      startNewGame();
    }
  }, [isPlaying]);

  const handleCashOut = () => {
    if (gameState === 'running' && !hasCashedOut) {
      const finalMult = multiplierRef.current;
      setHasCashedOut(true);
      setCashOutMultiplier(finalMult);
      
      const newBet: SessionBet = {
        id: Date.now().toString(),
        amount: betAmount,
        multiplier: parseFloat(finalMult.toFixed(2)),
        outcome: 'win',
        winAmount: Math.floor(betAmount * finalMult),
        timestamp: new Date().toLocaleTimeString()
      };
      setSessionBets(prev => [newBet, ...prev]);

      onResult({ 
        result: 'win', 
        multiplier: parseFloat(finalMult.toFixed(2)), 
        winAmount: Math.floor(betAmount * finalMult) 
      });
    }
  };

  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col p-6 overflow-hidden">
      {/* Game Display */}
      <div className="flex-1 relative flex flex-col items-center justify-center">
        {/* Background Grid/Effect */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#22c55e_1px,transparent_1px),linear-gradient(to_bottom,#22c55e_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>

        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center space-y-4 z-10"
            >
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
                <Zap className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Ready to Launch?</h2>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Place your bet to start</p>
            </motion.div>
          )}

          {gameState === 'running' && (
            <motion.div
              key="running"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center z-10"
            >
              <motion.div 
                animate={{ 
                  scale: [1, 1.05, 1],
                  color: multiplier > 10 ? '#f59e0b' : '#ffffff'
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-7xl font-black italic tracking-tighter mb-2"
              >
                {multiplier.toFixed(2)}x
              </motion.div>
              <div className="flex items-center justify-center gap-2 text-green-500 font-black uppercase tracking-widest text-xs">
                <TrendingUp className="w-4 h-4" />
                Rising...
              </div>
              
              {hasCashedOut && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-green-500/20 border border-green-500/30 rounded-2xl"
                >
                  <p className="text-green-500 font-black text-sm uppercase italic">
                    Cashed Out at {cashOutMultiplier.toFixed(2)}x
                  </p>
                  <p className="text-white font-bold text-xs mt-1">
                    Win: {formatCurrency(Math.floor(betAmount * cashOutMultiplier))}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}

          {gameState === 'crashed' && (
            <motion.div
              key="crashed"
              initial={{ opacity: 0, scale: 1.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center z-10"
            >
              <div className="text-7xl font-black text-red-500 italic tracking-tighter mb-2">
                CRASHED!
              </div>
              <div className="text-2xl font-black text-white italic tracking-tighter opacity-50">
                @{multiplier.toFixed(2)}x
              </div>
              <button
                onClick={() => {
                  setGameState('idle');
                  setIsPlaying(false);
                }}
                className="mt-6 flex items-center gap-2 mx-auto bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Visual Line Chart (Simplified) */}
        {gameState === 'running' && (
          <svg className="absolute bottom-0 left-0 w-full h-full pointer-events-none overflow-visible">
            <motion.path
              d={`M 0 ${400} Q ${200} ${400 - (multiplier - 1) * 20} ${400} ${400 - (multiplier - 1) * 50}`}
              fill="none"
              stroke="url(#lineGradient)"
              strokeWidth="4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
            />
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
          </svg>
        )}
      </div>

      {/* Controls & History */}
      <div className="mt-auto space-y-4 z-20">
        {/* Session History (Collapsible) */}
        <div className="bg-zinc-950/80 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
          <button 
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-zinc-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Session History</span>
              {sessionBets.length > 0 && (
                <span className="bg-amber-500 text-zinc-950 text-[8px] font-black px-1.5 py-0.5 rounded-full">
                  {sessionBets.length}
                </span>
              )}
            </div>
            {isHistoryExpanded ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronUp className="w-4 h-4 text-zinc-500" />}
          </button>
          
          <AnimatePresence>
            {isHistoryExpanded && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 max-h-[150px] overflow-y-auto space-y-2 custom-scrollbar">
                  {sessionBets.length === 0 ? (
                    <p className="text-[10px] text-zinc-600 text-center py-4 font-bold uppercase tracking-widest">No bets this session</p>
                  ) : (
                    sessionBets.map((bet) => (
                      <div key={bet.id} className="flex items-center justify-between p-2 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex flex-col">
                          <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{bet.timestamp}</span>
                          <span className="text-[10px] font-black text-white">PKR {bet.amount}</span>
                        </div>
                        <div className="text-right">
                          <div className={cn(
                            "text-[10px] font-black italic",
                            bet.outcome === 'win' ? "text-green-500" : "text-red-500"
                          )}>
                            {bet.outcome === 'win' ? `${bet.multiplier}x` : 'CRASHED'}
                          </div>
                          <div className="text-[10px] font-black text-white">
                            {bet.outcome === 'win' ? `+${formatCurrency(bet.winAmount)}` : `-${formatCurrency(bet.amount)}`}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick History Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {history.map((val, i) => (
            <span 
              key={i}
              className={cn(
                "px-2 py-1 rounded-lg text-[10px] font-black italic shrink-0 border",
                val >= 2 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
              )}
            >
              {val.toFixed(2)}x
            </span>
          ))}
        </div>

        {/* Quick Bet Buttons */}
        {gameState === 'idle' && !isPlaying && (
          <div className="flex gap-2 justify-center mb-4">
            {[100, 500, 1000, 5000].map(amount => (
              <button 
                key={amount}
                onClick={() => setBetAmount(amount)}
                className={cn(
                  "px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                  betAmount === amount 
                    ? "bg-amber-500 text-zinc-950 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]" 
                    : "bg-zinc-900/50 text-zinc-500 border-white/5 hover:border-white/20 backdrop-blur-sm"
                )}
              >
                {amount}
              </button>
            ))}
          </div>
        )}

        {/* Action Button */}
        <div className="relative">
          {gameState === 'running' && !hasCashedOut ? (
            <button
              onClick={handleCashOut}
              className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 py-6 rounded-[2rem] font-black text-xl uppercase italic tracking-tighter shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-3"
            >
              <Wallet className="w-6 h-6" />
              CASH OUT @ {multiplier.toFixed(2)}x
            </button>
          ) : (
            <div className="h-[76px] flex items-center justify-center text-zinc-600 font-black uppercase tracking-[0.2em] text-[10px] border-2 border-dashed border-white/5 rounded-[2rem]">
              {gameState === 'idle' ? 'Waiting for Bet...' : 'Round Ended'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
