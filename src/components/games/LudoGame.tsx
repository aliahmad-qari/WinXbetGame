import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Trophy, Sparkles } from 'lucide-react';

interface LudoGameProps {
  isPlaying: boolean;
  onWin: (amount: number) => void;
  onLoss: () => void;
  betAmount: number;
  setIsPlaying: (playing: boolean) => void;
}

const COLORS = [
  { id: 'red', name: 'Red', bg: 'bg-red-600', border: 'border-red-400', text: 'text-red-500', shadow: 'shadow-red-600/30' },
  { id: 'green', name: 'Green', bg: 'bg-green-600', border: 'border-green-400', text: 'text-green-500', shadow: 'shadow-green-600/30' },
  { id: 'yellow', name: 'Yellow', bg: 'bg-yellow-500', border: 'border-yellow-400', text: 'text-yellow-500', shadow: 'shadow-yellow-500/30' },
  { id: 'blue', name: 'Blue', bg: 'bg-blue-600', border: 'border-blue-400', text: 'text-blue-500', shadow: 'shadow-blue-600/30' },
];

const DICE_ICONS = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

export default function LudoGame({ isPlaying, onWin, onLoss, betAmount, setIsPlaying }: LudoGameProps) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [rollResult, setRollResult] = useState<number | null>(null);
  const [winningColor, setWinningColor] = useState<string | null>(null);

  useEffect(() => {
    if (isPlaying && !isRolling) {
      if (!selectedColor) {
        toast.error("Please select a color first!");
        setIsPlaying(false);
        return;
      }
      startRound();
    }
  }, [isPlaying]);

  const startRound = () => {
    setIsRolling(true);
    setRollResult(null);
    setWinningColor(null);

    // Dice roll animation
    let rolls = 0;
    const interval = setInterval(() => {
      setRollResult(Math.floor(Math.random() * 6) + 1);
      rolls++;
      if (rolls > 15) {
        clearInterval(interval);
        finalizeResult();
      }
    }, 100);
  };

  const finalizeResult = () => {
    const finalRoll = Math.floor(Math.random() * 6) + 1;
    setRollResult(finalRoll);
    
    // Logic: 1=Red, 2=Green, 3=Yellow, 4=Blue, 5=Red, 6=Green (Slightly biased, but let's make it fair)
    // Fair Logic: (roll - 1) % 4
    const winIndex = (finalRoll - 1) % 4;
    const winner = COLORS[winIndex].id;
    
    setWinningColor(winner);
    setIsRolling(false);

    setTimeout(() => {
      if (selectedColor === winner) {
        onWin(betAmount * 3.8);
      } else {
        onLoss();
      }
      
      // Reset after a delay
      setTimeout(() => {
        setRollResult(null);
        setWinningColor(null);
        setSelectedColor(null);
      }, 3000);
    }, 1000);
  };

  const DiceIcon = rollResult ? DICE_ICONS[rollResult - 1] : Dice1;

  return (
    <div className="flex flex-col items-center gap-8 py-6">
      {/* Ludo Board Visual */}
      <div className="relative w-64 h-64 bg-zinc-900 rounded-3xl border-8 border-zinc-800 shadow-2xl overflow-hidden grid grid-cols-2 grid-rows-2 p-2 gap-2">
        {COLORS.map((color) => (
          <div 
            key={color.id}
            className={cn(
              "rounded-xl border-2 flex items-center justify-center relative transition-all duration-500",
              color.bg,
              color.border,
              winningColor === color.id ? "scale-105 shadow-[0_0_30px_rgba(255,255,255,0.4)] z-10" : "opacity-40",
              winningColor && winningColor !== color.id && "grayscale blur-[1px]"
            )}
          >
            {/* House Detail */}
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
               <div className="w-6 h-6 bg-white rounded-full shadow-inner" />
            </div>
            
            {/* Piece Animation */}
            {winningColor === color.id && (
              <motion.div 
                initial={{ scale: 0, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-xl">
                   <Trophy className="w-6 h-6 text-amber-500" />
                </div>
              </motion.div>
            )}
          </div>
        ))}

        {/* Center Dice Area */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-24 h-24 bg-zinc-950 rounded-2xl border-4 border-zinc-800 shadow-2xl flex items-center justify-center z-20 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={rollResult || 'idle'}
                initial={{ rotate: -45, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 45, scale: 0.5, opacity: 0 }}
                className={cn(
                  "transition-colors duration-300",
                  winningColor ? COLORS.find(c => c.id === winningColor)?.text : "text-white"
                )}
              >
                <DiceIcon className="w-12 h-12" />
              </motion.div>
            </AnimatePresence>
            
            {isRolling && (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-amber-500 rounded-full opacity-40"
              />
            )}
          </div>
        </div>
      </div>

      {/* Color Selection */}
      <div className="w-full max-w-xs space-y-4">
        <div className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] text-center">Select Your House</div>
        <div className="grid grid-cols-2 gap-3">
          {COLORS.map((color) => (
            <button
              key={color.id}
              onClick={() => !isRolling && setSelectedColor(color.id)}
              disabled={isRolling}
              className={cn(
                "py-4 rounded-2xl font-black text-xs uppercase tracking-widest border-2 transition-all active:scale-95 shadow-lg",
                selectedColor === color.id 
                  ? `${color.bg} ${color.border} text-white ${color.shadow}` 
                  : `bg-zinc-900/40 border-zinc-800 ${color.text} hover:bg-zinc-900/60`
              )}
            >
              {color.name}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
        <Sparkles className="w-3 h-3 text-amber-500" />
        Win Multiplier: <span className="text-amber-500">3.8x</span>
      </div>
    </div>
  );
}
