import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';

interface RouletteGameProps {
  isPlaying: boolean;
  onWin: (amount: number) => void;
  onLoss: () => void;
  betAmount: number;
  setIsPlaying: (playing: boolean) => void;
}

const NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

export default function RouletteGame({ isPlaying, onWin, onLoss, betAmount, setIsPlaying }: RouletteGameProps) {
  const [selectedBets, setSelectedBets] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPlaying && !isSpinning) {
      if (selectedBets.length === 0) {
        toast.error("Please place at least one bet!");
        setIsPlaying(false);
        return;
      }
      startSpin();
    }
  }, [isPlaying]);

  const startSpin = () => {
    setIsSpinning(true);
    setWinningNumber(null);
    
    const extraSpins = 5 + Math.random() * 5;
    const newRotation = rotation + extraSpins * 360 + Math.random() * 360;
    setRotation(newRotation);

    setTimeout(() => {
      const finalRotation = newRotation % 360;
      const segmentSize = 360 / NUMBERS.length;
      const index = Math.floor(((360 - finalRotation + segmentSize / 2) % 360) / segmentSize);
      const winNum = NUMBERS[index];
      
      setWinningNumber(winNum);
      setIsSpinning(false);
      checkWin(winNum);
    }, 5000);
  };

  const checkWin = (num: number) => {
    let totalWinMultiplier = 0;
    const isRed = RED_NUMBERS.includes(num);
    const isEven = num !== 0 && num % 2 === 0;
    const isOdd = num !== 0 && num % 2 !== 0;

    selectedBets.forEach(bet => {
      if (bet === 'red' && isRed) totalWinMultiplier += 2;
      else if (bet === 'black' && !isRed && num !== 0) totalWinMultiplier += 2;
      else if (bet === 'even' && isEven) totalWinMultiplier += 2;
      else if (bet === 'odd' && isOdd) totalWinMultiplier += 2;
      else if (parseInt(bet) === num) totalWinMultiplier += 36;
    });

    if (totalWinMultiplier > 0) {
      onWin(betAmount * (totalWinMultiplier / selectedBets.length));
    } else {
      onLoss();
    }
  };

  const toggleBet = (bet: string) => {
    if (isSpinning) return;
    setSelectedBets(prev => 
      prev.includes(bet) ? prev.filter(b => b !== bet) : [...prev, bet]
    );
  };

  return (
    <div className="flex flex-col items-center gap-8 py-4">
      {/* Roulette Wheel */}
      <div className="relative w-72 h-72 md:w-96 md:h-96">
        {/* Pointer */}
        <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-30">
          <motion.div 
            animate={isSpinning ? { rotate: [0, -5, 5, 0], scale: [1, 1.1, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="w-6 h-10 bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]" 
            style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} 
          />
        </div>
        
        {/* Outer Ring Decoration */}
        <div className="absolute inset-[-10px] rounded-full border-[12px] border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-0" />

        <motion.div
          ref={wheelRef}
          animate={{ rotate: rotation }}
          transition={{ 
            duration: 6, 
            ease: [0.2, 0, 0.1, 1] // Custom cubic-bezier for natural deceleration
          }}
          className="w-full h-full rounded-full border-8 border-zinc-900 shadow-2xl relative overflow-hidden bg-zinc-950 z-10"
        >
          {NUMBERS.map((num, i) => {
            const angle = (i * 360) / NUMBERS.length;
            const isRed = RED_NUMBERS.includes(num);
            const isGreen = num === 0;
            const isWinning = winningNumber === num && !isSpinning;
            
            return (
              <div
                key={num}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1/2 origin-bottom flex flex-col items-center"
                style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
              >
                <motion.div 
                  animate={isWinning ? { scale: 1.2, brightness: 1.5 } : {}}
                  className={cn(
                    "w-7 h-10 flex items-center justify-center text-[10px] font-black text-white rounded-t-sm transition-all duration-300",
                    isGreen ? "bg-green-600" : isRed ? "bg-red-600" : "bg-zinc-950",
                    isWinning && "shadow-[0_0_15px_rgba(255,255,255,0.8)] z-20 border-2 border-white"
                  )}
                >
                  <span style={{ transform: 'rotate(180deg)' }}>{num}</span>
                </motion.div>
                
                {/* Divider Line */}
                <div className="w-[1px] h-full bg-white/5" />
              </div>
            );
          })}
          
          {/* Inner Decorative Rings */}
          <div className="absolute inset-6 rounded-full border-2 border-white/5 pointer-events-none" />
          <div className="absolute inset-12 rounded-full border border-white/5 pointer-events-none" />
          
          {/* Center Hub */}
          <div className="absolute inset-[30%] rounded-full bg-gradient-to-br from-zinc-800 via-zinc-900 to-black border-4 border-zinc-700 shadow-[inset_0_2px_10px_rgba(255,255,255,0.1),0_10px_30px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center z-20">
             <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Result</div>
             <AnimatePresence mode="wait">
               <motion.div 
                 key={winningNumber}
                 initial={{ scale: 0.5, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 className={cn(
                   "text-4xl font-black transition-colors duration-300",
                   winningNumber === 0 ? "text-green-500" : RED_NUMBERS.includes(winningNumber!) ? "text-red-500" : "text-white"
                 )}
               >
                 {winningNumber !== null ? winningNumber : '?'}
               </motion.div>
             </AnimatePresence>
             {isSpinning && (
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                 className="absolute inset-0 border-t-2 border-amber-500 rounded-full opacity-20"
               />
             )}
          </div>
        </motion.div>
      </div>

      {/* Betting Board */}
      <div className="w-full max-w-md space-y-6 px-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => toggleBet('red')}
            disabled={isSpinning}
            className={cn(
              "py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border-2 transition-all active:scale-95 shadow-lg",
              selectedBets.includes('red') 
                ? "bg-red-600 border-red-400 text-white shadow-red-600/30" 
                : "bg-red-950/20 border-red-900/40 text-red-500 hover:bg-red-950/30"
            )}
          >
            Red (2x)
          </button>
          <button
            onClick={() => toggleBet('black')}
            disabled={isSpinning}
            className={cn(
              "py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border-2 transition-all active:scale-95 shadow-lg",
              selectedBets.includes('black') 
                ? "bg-zinc-900 border-zinc-700 text-white shadow-zinc-900/30" 
                : "bg-zinc-900/20 border-zinc-800 text-zinc-500 hover:bg-zinc-900/30"
            )}
          >
            Black (2x)
          </button>
          <button
            onClick={() => toggleBet('even')}
            disabled={isSpinning}
            className={cn(
              "py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border-2 transition-all active:scale-95 shadow-lg",
              selectedBets.includes('even') 
                ? "bg-amber-600 border-amber-400 text-white shadow-amber-600/30" 
                : "bg-amber-950/20 border-amber-900/40 text-amber-500 hover:bg-amber-950/30"
            )}
          >
            Even (2x)
          </button>
          <button
            onClick={() => toggleBet('odd')}
            disabled={isSpinning}
            className={cn(
              "py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border-2 transition-all active:scale-95 shadow-lg",
              selectedBets.includes('odd') 
                ? "bg-amber-600 border-amber-400 text-white shadow-amber-600/30" 
                : "bg-amber-950/20 border-amber-900/40 text-amber-500 hover:bg-amber-950/30"
            )}
          >
            Odd (2x)
          </button>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-3xl border border-white/5 backdrop-blur-sm">
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 37 }).map((_, i) => (
              <button
                key={i}
                onClick={() => toggleBet(i.toString())}
                disabled={isSpinning}
                className={cn(
                  "aspect-square flex items-center justify-center rounded-xl text-[10px] font-black border transition-all active:scale-90",
                  selectedBets.includes(i.toString()) 
                    ? "bg-amber-500 border-amber-400 text-zinc-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]" 
                    : i === 0 
                      ? "bg-green-900/20 border-green-800 text-green-500 hover:bg-green-900/30" 
                      : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:bg-zinc-900"
                )}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
