import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Loader2, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

interface DragonTigerGameProps {
  isDemo: boolean;
  betAmount: number;
  onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function DragonTigerGame({ isDemo, betAmount, onResult, isPlaying, setIsPlaying }: DragonTigerGameProps) {
  const [selectedSide, setSelectedSide] = useState<'dragon' | 'tiger' | null>(null);
  const [status, setStatus] = useState<'waiting' | 'battling' | 'result'>('waiting');
  const [winner, setWinner] = useState<'dragon' | 'tiger' | null>(null);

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
    
    setStatus('battling');

    // Simulate battle
    setTimeout(async () => {
      const result = Math.random() > 0.5 ? 'dragon' : 'tiger';
      setWinner(result);
      setStatus('result');

      const win = selectedSide === result;
      const multiplier = 2.0;
      await onResult({
        result: win ? 'win' : 'lose',
        multiplier: win ? multiplier : 0,
        winAmount: win ? betAmount * multiplier : 0
      });
    }, 2500);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-[#0a1a0a]">
      {/* Header Info */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Demo Mode</span>
          <h2 className="text-xl font-black text-white tracking-tighter uppercase">Dragon vs Tiger</h2>
          <p className="text-[10px] text-zinc-500 font-medium">Apni side choose karein aur battle ka result dekhein.</p>
        </div>
        <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center border border-red-500/30">
          <Zap className="w-5 h-5 text-red-500" />
        </div>
      </div>

      {/* Battle Area */}
      <div className="relative z-20 w-full max-w-sm space-y-12">
        <div className="flex items-center justify-center gap-6">
          {/* Dragon Side */}
          <button
            disabled={status !== 'waiting'}
            onClick={() => setSelectedSide('dragon')}
            className={cn(
              "flex-1 aspect-square rounded-3xl border-2 transition-all flex flex-col items-center justify-center space-y-3 relative overflow-hidden",
              selectedSide === 'dragon' 
                ? "bg-red-500 border-red-500 text-white shadow-2xl shadow-red-500/20" 
                : "bg-[#0a1a0a] border-white/5 text-zinc-500 hover:border-red-500/50"
            )}
          >
            <Shield className="w-10 h-10" />
            <span className="text-xs font-black uppercase tracking-widest">Dragon</span>
            {selectedSide === 'dragon' && (
              <motion.div layoutId="glow" className="absolute inset-0 bg-white/10" />
            )}
          </button>

          <div className="text-2xl font-black text-zinc-800 italic">VS</div>

          {/* Tiger Side */}
          <button
            disabled={status !== 'waiting'}
            onClick={() => setSelectedSide('tiger')}
            className={cn(
              "flex-1 aspect-square rounded-3xl border-2 transition-all flex flex-col items-center justify-center space-y-3 relative overflow-hidden",
              selectedSide === 'tiger' 
                ? "bg-amber-500 border-amber-500 text-zinc-950 shadow-2xl shadow-amber-500/20" 
                : "bg-[#0a1a0a] border-white/5 text-zinc-500 hover:border-amber-500/50"
            )}
          >
            <Zap className="w-10 h-10" />
            <span className="text-xs font-black uppercase tracking-widest">Tiger</span>
            {selectedSide === 'tiger' && (
              <motion.div layoutId="glow" className="absolute inset-0 bg-white/10" />
            )}
          </button>
        </div>

        {/* Action Button */}
        {status === 'waiting' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center space-y-4"
          >
            <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Select Your Side</div>
          </motion.div>
        )}

        {/* Battling State */}
        {status === 'battling' && (
          <div className="flex flex-col items-center space-y-6">
            <div className="flex items-center gap-8">
              <motion.div
                animate={{ x: [0, 20, 0] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center"
              >
                <Shield className="w-6 h-6 text-white" />
              </motion.div>
              <div className="text-2xl font-black text-amber-500 animate-pulse">BATTLE</div>
              <motion.div
                animate={{ x: [0, -20, 0] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center"
              >
                <Zap className="w-6 h-6 text-zinc-950" />
              </motion.div>
            </div>
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Fight in progress...</span>
          </div>
        )}

        {/* Result State */}
        {status === 'result' && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center space-y-6"
          >
            <div className={cn(
              "w-full py-8 rounded-3xl flex flex-col items-center space-y-4 border-2 shadow-2xl",
              winner === 'dragon' ? "bg-red-500/10 border-red-500/50" : "bg-amber-500/10 border-amber-500/50"
            )}>
              <div className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center shadow-2xl",
                winner === 'dragon' ? "bg-red-500 shadow-red-500/40" : "bg-amber-500 shadow-amber-500/40"
              )}>
                {winner === 'dragon' ? <Shield className="w-10 h-10 text-white" /> : <Zap className="w-10 h-10 text-zinc-950" />}
              </div>
              <div className={cn(
                "text-2xl font-black uppercase tracking-widest",
                winner === 'dragon' ? "text-red-500" : "text-amber-500"
              )}>
                {winner} Wins!
              </div>
            </div>
            <button
              onClick={() => {
                setStatus('waiting');
                setSelectedSide(null);
                setWinner(null);
                setIsPlaying(false);
              }}
              className="bg-zinc-800 hover:bg-zinc-700 text-white px-10 py-4 rounded-full font-black text-[10px] uppercase tracking-widest transition-all"
            >
              Next Round
            </button>
          </motion.div>
        )}
      </div>

      {/* Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-red-500 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-amber-500 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
