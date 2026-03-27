import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Loader2, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

interface TeenPattiGameProps {
  isDemo: boolean;
  betAmount: number;
  onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function TeenPattiGame({ isDemo, betAmount, onResult, isPlaying, setIsPlaying }: TeenPattiGameProps) {
  const [selectedSide, setSelectedSide] = useState<'low' | 'mid' | 'high' | null>(null);
  const [revealedCard, setRevealedCard] = useState<number | null>(null);
  const [status, setStatus] = useState<'waiting' | 'revealing' | 'result'>('waiting');

  const sides = [
    { id: 'low', label: 'Low', value: '7', icon: '7' },
    { id: 'mid', label: 'Mid', value: 'J', icon: 'J' },
    { id: 'high', label: 'High', value: 'A', icon: 'A' }
  ];

  useEffect(() => {
    if (isPlaying && status === 'waiting') {
      if (selectedSide) {
        handlePlay();
      } else {
        toast.error('Please select a side first!');
        setIsPlaying(false);
      }
    }
  }, [isPlaying]);

  const handlePlay = async () => {
    if (!selectedSide) return;
    
    setStatus('revealing');
    setRevealedCard(null);

    // Simulate revealing
    setTimeout(async () => {
      const resultValue = Math.floor(Math.random() * 13) + 1; // 1-13
      setRevealedCard(resultValue);
      setStatus('result');

      let win = false;
      if (selectedSide === 'low' && resultValue <= 6) win = true;
      if (selectedSide === 'mid' && resultValue >= 7 && resultValue <= 10) win = true;
      if (selectedSide === 'high' && resultValue >= 11) win = true;

      const multiplier = 2.5;
      await onResult({
        result: win ? 'win' : 'lose',
        multiplier: win ? multiplier : 0,
        winAmount: win ? betAmount * multiplier : 0
      });
    }, 2000);
  };

  const getCardDisplay = (val: number) => {
    if (val === 1) return 'A';
    if (val === 11) return 'J';
    if (val === 12) return 'Q';
    if (val === 13) return 'K';
    return val.toString();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-[#0a1a0a] overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-500/5 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-green-500/5 rounded-full blur-[100px] animate-pulse delay-700" />
      </div>

      {/* Header Info */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Demo Mode</span>
          <h2 className="text-xl font-black text-white tracking-tighter uppercase">Teen Patti Hand Pick</h2>
          <p className="text-[10px] text-zinc-500 font-medium">Apni side choose karein, phir round start karein.</p>
        </div>
        <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
          <Trophy className="w-5 h-5 text-amber-500" />
        </div>
      </div>

      {/* Selection Area */}
      <div className="relative z-20 w-full max-w-sm space-y-8">
        <div className="flex items-center justify-center gap-4">
          {sides.map((side) => (
            <button
              key={side.id}
              disabled={status !== 'waiting'}
              onClick={() => setSelectedSide(side.id as any)}
              className={cn(
                "flex-1 aspect-[3/4] rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center space-y-2 relative overflow-hidden group",
                selectedSide === side.id 
                  ? "bg-amber-500 border-amber-400 text-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.3)] scale-105" 
                  : "bg-zinc-900/40 border-white/5 text-zinc-500 hover:border-amber-500/50 hover:bg-zinc-900/60"
              )}
            >
              <span className={cn(
                "text-3xl font-black transition-transform duration-300",
                selectedSide === side.id ? "scale-110" : "group-hover:scale-110"
              )}>{side.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{side.label}</span>
              
              {selectedSide === side.id && (
                <motion.div 
                  layoutId="active-glow"
                  className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Action Button Info */}
        {status === 'waiting' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center"
          >
            <div className="px-4 py-2 bg-zinc-900/80 border border-white/5 rounded-full backdrop-blur-sm">
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
                {selectedSide ? `Selected: ${selectedSide.toUpperCase()}` : 'Pick Your Card'}
              </span>
            </div>
          </motion.div>
        )}

        {/* Revealing State */}
        <AnimatePresence mode="wait">
          {status === 'revealing' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center space-y-6"
            >
              <div className="relative">
                <div className="w-24 h-24 bg-amber-500 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.4)] relative">
                  <Loader2 className="w-12 h-12 text-zinc-950 animate-spin" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-[-10px] border-2 border-amber-500/30 rounded-full"
                  />
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest animate-pulse">Revealing Card...</span>
                <div className="flex gap-1">
                  {[1, 2, 3].map(i => (
                    <motion.div 
                      key={i}
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                      className="w-1 h-1 bg-amber-500 rounded-full"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Result State */}
          {status === 'result' && revealedCard && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ type: "spring", damping: 12, stiffness: 100 }}
              className="flex flex-col items-center space-y-8"
            >
              <div className="relative group">
                <motion.div 
                  animate={{ 
                    boxShadow: ["0 0 20px rgba(255,255,255,0.1)", "0 0 40px rgba(255,255,255,0.3)", "0 0 20px rgba(255,255,255,0.1)"] 
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-40 h-56 bg-white rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden border-4 border-zinc-200"
                >
                  <div className="absolute top-4 left-4 text-zinc-950 font-black text-2xl">{getCardDisplay(revealedCard)}</div>
                  <div className="text-8xl font-black text-zinc-950">{getCardDisplay(revealedCard)}</div>
                  <div className="absolute bottom-4 right-4 text-zinc-950 font-black text-2xl rotate-180">{getCardDisplay(revealedCard)}</div>
                  
                  {/* Card Texture/Pattern */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle_at_center,#000_1px,transparent_1px)] bg-[size:10px_10px]" />
                </motion.div>
                
                {/* Result Badge */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className={cn(
                    "absolute -bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full font-black text-xs uppercase tracking-[0.2em] shadow-xl z-30",
                    (selectedSide === 'low' && revealedCard <= 6) ||
                    (selectedSide === 'mid' && revealedCard >= 7 && revealedCard <= 10) ||
                    (selectedSide === 'high' && revealedCard >= 11)
                      ? "bg-green-500 text-white shadow-green-500/40"
                      : "bg-red-500 text-white shadow-red-500/40"
                  )}
                >
                  {(selectedSide === 'low' && revealedCard <= 6) ||
                  (selectedSide === 'mid' && revealedCard >= 7 && revealedCard <= 10) ||
                  (selectedSide === 'high' && revealedCard >= 11)
                    ? "WINNER!"
                    : "LOST"}
                </motion.div>
              </div>

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={() => {
                  setStatus('waiting');
                  setSelectedSide(null);
                  setRevealedCard(null);
                  setIsPlaying(false);
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
              >
                Play Next Round
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Background Cards Decoration */}
      <div className="absolute inset-0 z-10 opacity-5 pointer-events-none flex items-center justify-center">
        <motion.div 
          animate={{ rotate: [12, 15, 12], x: [-48, -40, -48] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          className="w-64 h-80 bg-amber-500 rounded-3xl" 
        />
        <motion.div 
          animate={{ rotate: [-12, -15, -12], x: [48, 40, 48] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.5 }}
          className="w-64 h-80 bg-amber-500 rounded-3xl" 
        />
      </div>
    </div>
  );
}
