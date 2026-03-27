import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';

interface LuckyNumberGameProps {
  isPlaying: boolean;
  onWin: (amount: number) => void;
  onLoss: () => void;
  betAmount: number;
  setIsPlaying: (playing: boolean) => void;
}

export default function LuckyNumberGame({ isPlaying, onWin, onLoss, betAmount, setIsPlaying }: LuckyNumberGameProps) {
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [luckyNumber, setLuckyNumber] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  useEffect(() => {
    if (isPlaying && !isRolling) {
      if (selectedNumber === null) {
        toast.error("Please select a lucky number first!");
        setIsPlaying(false);
        return;
      }
      startRoll();
    }
  }, [isPlaying]);

  const startRoll = () => {
    setIsRolling(true);
    setLuckyNumber(null);
    
    setTimeout(() => {
      const result = Math.floor(Math.random() * 10) + 1;
      setLuckyNumber(result);
      
      if (result === selectedNumber) {
        onWin(betAmount * 10);
      } else {
        onLoss();
      }

      setTimeout(() => {
        setLuckyNumber(null);
        setSelectedNumber(null);
        setIsRolling(false);
      }, 3000);
    }, 2000);
  };

  const selectNumber = (n: number) => {
    if (isRolling) return;
    setSelectedNumber(n);
  };

  return (
    <div className="flex flex-col items-center gap-12 py-8">
      {/* Lucky Number Display */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-8 border-zinc-800 animate-pulse" />
        <div className="absolute inset-4 rounded-full border-4 border-amber-500/20 bg-zinc-900/50 backdrop-blur-sm shadow-inner" />
        
        <AnimatePresence mode="wait">
          {luckyNumber !== null ? (
            <motion.div
              key="result"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-7xl font-black text-amber-500 z-10"
            >
              {luckyNumber}
            </motion.div>
          ) : isRolling ? (
            <motion.div
              key="rolling"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
              className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full z-10"
            />
          ) : (
            <div key="placeholder" className="text-4xl font-black text-zinc-800 z-10">?</div>
          )}
        </AnimatePresence>
      </div>

      {/* Number Selection Grid */}
      <div className="w-full max-w-md space-y-4">
        <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Select Your Lucky Number</div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <button
              key={i + 1}
              onClick={() => selectNumber(i + 1)}
              disabled={isRolling}
              className={cn(
                "aspect-square flex items-center justify-center rounded-xl text-lg font-black border-2 transition-all shadow-lg",
                selectedNumber === i + 1 
                  ? "bg-amber-500 border-amber-400 text-zinc-950 scale-110" 
                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-amber-500/50"
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
        Win Multiplier: <span className="text-amber-500">10.0x</span>
      </div>
    </div>
  );
}
