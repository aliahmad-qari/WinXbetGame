import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';

interface HighLowGameProps {
  isPlaying: boolean;
  onWin: (amount: number) => void;
  onLoss: () => void;
  betAmount: number;
  setIsPlaying: (playing: boolean) => void;
}

const CARDS = [
  '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'
];

const CARD_VALUES: Record<string, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
};

export default function HighLowGame({ isPlaying, onWin, onLoss, betAmount, setIsPlaying }: HighLowGameProps) {
  const [currentCard, setCurrentCard] = useState<string>(CARDS[Math.floor(Math.random() * CARDS.length)]);
  const [nextCard, setNextCard] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<'higher' | 'lower' | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);

  useEffect(() => {
    if (isPlaying && !isRevealing) {
      if (prediction === null) {
        toast.error("Please predict Higher or Lower first!");
        setIsPlaying(false);
        return;
      }
      revealNextCard();
    }
  }, [isPlaying]);

  const revealNextCard = () => {
    setIsRevealing(true);
    const newNextCard = CARDS[Math.floor(Math.random() * CARDS.length)];
    
    setTimeout(() => {
      setNextCard(newNextCard);
      const currentVal = CARD_VALUES[currentCard];
      const nextVal = CARD_VALUES[newNextCard];
      
      const isWin = (prediction === 'higher' && nextVal > currentVal) || 
                    (prediction === 'lower' && nextVal < currentVal);
      
      if (isWin) {
        onWin(betAmount * 2);
      } else {
        onLoss();
      }

      setTimeout(() => {
        setCurrentCard(newNextCard);
        setNextCard(null);
        setPrediction(null);
        setIsRevealing(false);
      }, 2000);
    }, 1000);
  };

  const handlePredict = (p: 'higher' | 'lower') => {
    if (isRevealing) return;
    setPrediction(p);
  };

  return (
    <div className="flex flex-col items-center gap-12 py-8">
      <div className="flex gap-8 items-center">
        {/* Current Card */}
        <div className="flex flex-col items-center gap-4">
          <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Current Card</div>
          <motion.div
            key={currentCard}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            className="w-32 h-48 bg-white rounded-2xl shadow-2xl flex items-center justify-center border-4 border-zinc-200"
          >
            <div className="text-5xl font-black text-zinc-950">{currentCard}</div>
          </motion.div>
        </div>

        <div className="text-2xl font-black text-zinc-800">VS</div>

        {/* Next Card */}
        <div className="flex flex-col items-center gap-4">
          <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Next Card</div>
          <div className="relative w-32 h-48">
            <AnimatePresence mode="wait">
              {nextCard ? (
                <motion.div
                  key={nextCard}
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -90, opacity: 0 }}
                  className="w-full h-full bg-white rounded-2xl shadow-2xl flex items-center justify-center border-4 border-zinc-200 absolute inset-0"
                >
                  <div className="text-5xl font-black text-zinc-950">{nextCard}</div>
                </motion.div>
              ) : (
                <div className="w-full h-full bg-zinc-900 rounded-2xl border-4 border-zinc-800 flex items-center justify-center shadow-inner">
                  <div className="text-4xl font-black text-zinc-800">?</div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
        <button
          onClick={() => handlePredict('higher')}
          disabled={isRevealing}
          className={cn(
            "py-4 rounded-2xl font-black text-sm uppercase tracking-widest border-2 transition-all shadow-lg",
            prediction === 'higher' ? "bg-amber-500 border-amber-400 text-zinc-950" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-amber-500/50"
          )}
        >
          Higher
        </button>
        <button
          onClick={() => handlePredict('lower')}
          disabled={isRevealing}
          className={cn(
            "py-4 rounded-2xl font-black text-sm uppercase tracking-widest border-2 transition-all shadow-lg",
            prediction === 'lower' ? "bg-amber-500 border-amber-400 text-zinc-950" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-amber-500/50"
          )}
        >
          Lower
        </button>
      </div>

      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
        Win Multiplier: <span className="text-amber-500">2.0x</span>
      </div>
    </div>
  );
}
