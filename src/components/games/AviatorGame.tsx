import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AviatorGameProps {
  isDemo: boolean;
  betAmount: number;
  setBetAmount: (amount: number) => void;
  onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function AviatorGame({ isDemo, betAmount, setBetAmount, onResult, isPlaying, setIsPlaying }: AviatorGameProps) {
  const [multiplier, setMultiplier] = useState(1.00);
  const [status, setStatus] = useState<'waiting' | 'flying' | 'crashed' | 'won'>('waiting');
  const [crashedAt, setCrashedAt] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isPlaying && status === 'waiting') {
      startRound();
    }
  }, [isPlaying]);

  const startRound = () => {
    setStatus('flying');
    setMultiplier(1.00);
    
    // Determine crash point (random between 1.1 and 10.0)
    const crashPoint = Math.random() * 9 + 1.1;
    setCrashedAt(crashPoint);

    const startTime = Date.now();
    
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      // Exponential growth: multiplier = 1.05 ^ elapsed
      const newMultiplier = Math.pow(1.08, elapsed);
      
      if (newMultiplier >= crashPoint) {
        clearInterval(timerRef.current!);
        setStatus('crashed');
        onResult({ result: 'lose', multiplier: 0, winAmount: 0 });
      } else {
        setMultiplier(newMultiplier);
      }
    }, 50);
  };

  const handleCashout = () => {
    if (status === 'flying') {
      clearInterval(timerRef.current!);
      setStatus('won');
      onResult({ 
        result: 'win', 
        multiplier: parseFloat(multiplier.toFixed(2)), 
        winAmount: betAmount * multiplier 
      });
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-[#0a1a0a] overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#22c55e05_0%,transparent_70%)]" />
        <motion.div 
          animate={{ 
            opacity: status === 'flying' ? [0.05, 0.1, 0.05] : 0.05,
            scale: status === 'flying' ? [1, 1.1, 1] : 1
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" 
        />
        
        {/* Moving Speed Lines */}
        {status === 'flying' && (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ x: '120%', y: `${Math.random() * 100}%` }}
                animate={{ x: '-20%' }}
                transition={{ 
                  duration: 0.5 + Math.random() * 0.5, 
                  repeat: Infinity, 
                  delay: Math.random() * 2,
                  ease: "linear"
                }}
                className="absolute h-[1px] w-20 bg-gradient-to-r from-transparent via-green-500/20 to-transparent"
              />
            ))}
          </div>
        )}
      </div>

      {/* Header Info */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Demo Mode</span>
          <h2 className="text-xl font-black text-white tracking-tighter uppercase">Aviator Run</h2>
          <p className="text-[10px] text-zinc-500 font-medium">Plane udta dekhein aur round finish pe result milega.</p>
        </div>
        <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center border border-green-500/30">
          <Plane className="w-5 h-5 text-green-500" />
        </div>
      </div>

      {/* Multiplier Display */}
      <div className="relative z-20 text-center space-y-2">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Multiplier</span>
        <motion.div 
          key={status === 'crashed' ? 'crashed' : 'flying'}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: status === 'crashed' ? [1, 1.2, 1] : 1,
            opacity: 1 
          }}
          className={cn(
            "text-7xl font-black tracking-tighter transition-colors duration-300",
            status === 'crashed' ? "text-red-500" : status === 'won' ? "text-green-500" : "text-white"
          )}
        >
          {multiplier.toFixed(2)}x
        </motion.div>
        <div className="flex items-center justify-center gap-2">
          {status === 'flying' ? (
            <div className="flex items-center gap-2 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 backdrop-blur-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Flying High</span>
            </div>
          ) : status === 'won' ? (
            <div className="flex items-center gap-2 bg-green-500/20 px-4 py-1.5 rounded-full border border-green-500/40 backdrop-blur-sm">
              <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Victory!</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-zinc-800/50 px-4 py-1.5 rounded-full border border-white/5 backdrop-blur-sm">
              <Loader2 className="w-3 h-3 text-zinc-500 animate-spin" />
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Preparing...</span>
            </div>
          )}
        </div>
      </div>

      {/* Animation Area */}
      <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
        <AnimatePresence>
          {status === 'flying' && (
            <motion.div
              initial={{ x: -100, y: 100, rotate: -20 }}
              animate={{ 
                x: [null, 250], 
                y: [null, -250],
                rotate: [null, -35],
                scale: [1, 1.1, 1]
              }}
              exit={{ 
                scale: 0, 
                opacity: 0,
                rotate: 45,
                transition: { duration: 0.2 }
              }}
              transition={{ 
                duration: crashedAt * 2, 
                ease: "linear",
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute bottom-1/4 left-1/4 text-green-500"
            >
              <div className="relative">
                <Plane className="w-24 h-24 fill-current drop-shadow-[0_0_30px_rgba(34,197,94,0.6)]" />
                {/* Engine Glow */}
                <motion.div 
                  animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                  className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-green-400/30 blur-xl rounded-full"
                />
              </div>
            </motion.div>
          )}

          {status === 'crashed' && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [1, 4, 0], 
                opacity: [1, 0.8, 0],
              }}
              transition={{ duration: 0.8 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50"
            >
              {/* Explosion Effect */}
              <div className="relative w-64 h-64 flex items-center justify-center">
                <div className="absolute inset-0 bg-red-500 rounded-full blur-3xl opacity-60 animate-pulse" />
                <div className="absolute inset-0 bg-orange-500 rounded-full blur-2xl opacity-40 scale-75" />
                <div className="absolute inset-0 bg-yellow-500 rounded-full blur-xl opacity-20 scale-50" />
                
                {/* Particle Burst */}
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{ 
                      x: (Math.random() - 0.5) * 300, 
                      y: (Math.random() - 0.5) * 300,
                      opacity: 0,
                      scale: 0
                    }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="absolute w-2 h-2 bg-orange-400 rounded-full"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {status === 'won' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
            >
              {/* Celebration Confetti */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: (Math.random() - 0.5) * 100, 
                    y: 200, 
                    rotate: 0,
                    opacity: 1 
                  }}
                  animate={{ 
                    x: (Math.random() - 0.5) * 400, 
                    y: -400,
                    rotate: 360,
                    opacity: 0
                  }}
                  transition={{ 
                    duration: 1 + Math.random(), 
                    ease: "easeOut",
                    delay: Math.random() * 0.2
                  }}
                  className={cn(
                    "absolute w-2 h-2 rounded-sm",
                    ["bg-amber-400", "bg-green-400", "bg-blue-400", "bg-pink-400"][i % 4]
                  )}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Bet Buttons */}
      {status === 'waiting' && !isPlaying && (
        <div className="absolute bottom-36 left-6 right-6 z-30 flex gap-2 justify-center">
          {[100, 500, 1000, 5000].map(amount => (
            <button 
              key={amount}
              onClick={() => setBetAmount(amount)}
              className={cn(
                "px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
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

      {/* Cashout Button */}
      <AnimatePresence>
        {status === 'flying' && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-12 left-6 right-6 z-30"
          >
            <button
              onClick={handleCashout}
              className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 py-5 rounded-2xl font-black text-lg uppercase tracking-widest shadow-[0_20px_40px_rgba(245,158,11,0.3)] transition-all flex flex-col items-center group active:scale-95"
            >
              <span className="group-hover:scale-110 transition-transform">Cash Out</span>
              <span className="text-xs opacity-70 font-bold">PKR {(betAmount * multiplier).toFixed(0)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result Overlay */}
      {(status === 'crashed' || status === 'won') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn(
            "absolute inset-0 z-40 backdrop-blur-md flex flex-col items-center justify-center space-y-6",
            status === 'crashed' ? "bg-red-950/40" : "bg-green-950/40"
          )}
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className={cn(
              "px-10 py-4 rounded-3xl font-black uppercase tracking-[0.2em] text-lg border-2",
              status === 'crashed' 
                ? "bg-red-500 text-white shadow-[0_0_50px_rgba(239,68,68,0.4)] border-red-400" 
                : "bg-green-500 text-white shadow-[0_0_50px_rgba(34,197,94,0.4)] border-green-400"
            )}
          >
            {status === 'crashed' ? "FLEW AWAY!" : "WINNER!"}
          </motion.div>
          
          <div className="flex flex-col items-center gap-2">
            <div className="flex flex-col items-center">
              <span className="text-white/40 text-[10px] font-black uppercase tracking-widest">
                {status === 'crashed' ? `Crashed at ${multiplier.toFixed(2)}x` : `Cashed out at ${multiplier.toFixed(2)}x`}
              </span>
              {status === 'won' && (
                <span className="text-2xl font-black text-green-500 tracking-tighter">
                  +PKR {(betAmount * multiplier).toFixed(0)}
                </span>
              )}
            </div>
            <button 
              onClick={() => {
                setStatus('waiting');
                setIsPlaying(false);
              }}
              className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest transition-all"
            >
              {status === 'won' ? "Play Again" : "Try Again"}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
