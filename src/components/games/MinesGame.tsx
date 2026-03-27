import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bomb, Gem, Loader2, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MinesGameProps {
  isDemo: boolean;
  betAmount: number;
  onResult: (result: { result: 'win' | 'lose', multiplier: number, winAmount: number }) => Promise<void>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function MinesGame({ isDemo, betAmount, onResult, isPlaying, setIsPlaying }: MinesGameProps) {
  const [grid, setGrid] = useState<(null | 'gem' | 'bomb')[]>(Array(25).fill(null));
  const [minesCount, setMinesCount] = useState(3);
  const [status, setStatus] = useState<'waiting' | 'playing' | 'crashed' | 'cashed_out'>('waiting');
  const [gemsFound, setGemsFound] = useState(0);
  const [minePositions, setMinePositions] = useState<number[]>([]);

  const multipliers = [1.1, 1.3, 1.6, 2.0, 2.5, 3.2, 4.1, 5.4, 7.2, 9.8, 13.5, 19.0, 27.0, 40.0, 60.0];

  useEffect(() => {
    if (isPlaying && status === 'waiting') {
      startRound();
    }
  }, [isPlaying]);

  const startRound = () => {
    const newMines: number[] = [];
    while (newMines.length < minesCount) {
      const pos = Math.floor(Math.random() * 25);
      if (!newMines.includes(pos)) newMines.push(pos);
    }
    setMinePositions(newMines);
    setGrid(Array(25).fill(null));
    setGemsFound(0);
    setStatus('playing');
  };

  const handleCellClick = async (index: number) => {
    if (status !== 'playing' || grid[index] !== null) return;

    if (minePositions.includes(index)) {
      const newGrid = [...grid];
      minePositions.forEach(pos => newGrid[pos] = 'bomb');
      setGrid(newGrid);
      setStatus('crashed');
      await onResult({ result: 'lose', multiplier: 0, winAmount: 0 });
    } else {
      const newGrid = [...grid];
      newGrid[index] = 'gem';
      setGrid(newGrid);
      setGemsFound(prev => prev + 1);
    }
  };

  const handleCashout = async () => {
    if (status !== 'playing' || gemsFound === 0) return;
    
    const multiplier = multipliers[gemsFound - 1];
    setStatus('cashed_out');
    await onResult({
      result: 'win',
      multiplier,
      winAmount: betAmount * multiplier
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-[#0a1a0a] overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#3b82f610_0%,transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:30px_30px]" />
      </div>

      {/* Header Info */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Demo Mode</span>
          <h2 className="text-xl font-black text-white tracking-tighter uppercase">Mines Hunter</h2>
          <p className="text-[10px] text-zinc-500 font-medium">Gems dhundhein aur bombs se bachein. Kabhi bhi cashout karein.</p>
        </div>
        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30">
          <Gem className="w-5 h-5 text-blue-500" />
        </div>
      </div>

      {/* Game Grid */}
      <div className="relative z-20 w-full max-w-sm space-y-6">
        <motion.div 
          animate={status === 'crashed' ? { x: [-2, 2, -2, 2, 0], transition: { duration: 0.2, repeat: 2 } } : {}}
          className="grid grid-cols-5 gap-2 aspect-square"
        >
          {grid.map((cell, i) => (
            <button
              key={i}
              disabled={status !== 'playing' && status !== 'waiting'}
              onClick={() => status === 'waiting' ? startRound() : handleCellClick(i)}
              className={cn(
                "w-full h-full rounded-xl border-2 transition-all duration-300 flex items-center justify-center relative overflow-hidden group",
                cell === null ? "bg-zinc-900/40 border-white/5 hover:border-amber-500/50 hover:bg-zinc-900/60" : "",
                cell === 'gem' ? "bg-green-500 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.4)]" : "",
                cell === 'bomb' ? "bg-red-500 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.4)]" : ""
              )}
            >
              <AnimatePresence mode="wait">
                {cell === 'gem' && (
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="relative"
                  >
                    <Gem className="w-7 h-7 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 bg-white rounded-full blur-md -z-10"
                    />
                  </motion.div>
                )}
                {cell === 'bomb' && (
                  <motion.div
                    initial={{ scale: 0, rotate: 45 }}
                    animate={{ scale: [1.2, 1], rotate: 0 }}
                    transition={{ type: "spring", damping: 8 }}
                  >
                    <Bomb className="w-7 h-7 text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {cell === null && status === 'playing' && (
                <div className="w-1.5 h-1.5 bg-white/10 rounded-full group-hover:scale-150 group-hover:bg-amber-500/50 transition-all duration-300" />
              )}
              
              {status === 'waiting' && (
                <div className="w-full h-full bg-white/5 animate-pulse" />
              )}

              {/* Cell Shine Effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          ))}
        </motion.div>

        {/* Game Stats & Actions */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 bg-zinc-900/80 border border-white/5 rounded-2xl p-4 flex flex-col items-center backdrop-blur-sm">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Next Multiplier</span>
            <span className="text-2xl font-black text-white tracking-tighter">
              {gemsFound < multipliers.length ? multipliers[gemsFound].toFixed(2) : multipliers[multipliers.length - 1].toFixed(2)}x
            </span>
          </div>
          
          {status === 'playing' && (
            <button
              onClick={handleCashout}
              disabled={gemsFound === 0}
              className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_10px_30px_rgba(245,158,11,0.3)] transition-all flex flex-col items-center group active:scale-95"
            >
              <span className="group-hover:scale-105 transition-transform">Cash Out</span>
              <span className="text-[10px] font-bold opacity-70">PKR {(betAmount * (gemsFound > 0 ? multipliers[gemsFound - 1] : 1)).toFixed(0)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Result Overlays */}
      <AnimatePresence>
        {status === 'crashed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-red-950/60 backdrop-blur-md flex flex-col items-center justify-center space-y-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.6)]">
                <Bomb className="w-10 h-10 text-white animate-bounce" />
              </div>
              <div className="bg-red-500 text-white px-10 py-4 rounded-3xl font-black uppercase tracking-[0.2em] text-lg shadow-2xl border-2 border-red-400">
                BOOM! GAME OVER
              </div>
            </motion.div>
            
            <button 
              onClick={() => {
                setStatus('waiting');
                setGrid(Array(25).fill(null));
                setIsPlaying(false);
              }}
              className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {status === 'cashed_out' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-green-950/60 backdrop-blur-md flex flex-col items-center justify-center space-y-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.6)]">
                <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <div className="bg-green-500 text-white px-10 py-4 rounded-3xl font-black uppercase tracking-[0.2em] text-lg shadow-2xl border-2 border-green-400">
                CASHED OUT!
              </div>
              <span className="text-green-400 font-black text-xl">
                +{multipliers[gemsFound - 1].toFixed(2)}x
              </span>
            </motion.div>

            <button 
              onClick={() => {
                setStatus('waiting');
                setGrid(Array(25).fill(null));
                setIsPlaying(false);
              }}
              className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Next Round
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
