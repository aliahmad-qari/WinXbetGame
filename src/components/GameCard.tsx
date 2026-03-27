import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Play, Flame, Trophy } from 'lucide-react';
import { cn } from '../lib/utils';

interface GameCardProps {
  title: string;
  description?: string;
  image: string;
  path: string;
  color?: string;
  badge?: string;
  jackpot?: string;
}

export default function GameCard({ title, image, path, badge, jackpot }: GameCardProps) {
  return (
    <motion.div
      whileHover={{ 
        scale: 1.05, 
        translateY: -8,
        transition: { type: "spring", stiffness: 400, damping: 17 }
      }}
      className="group relative bg-[#0a1a0a] border border-zinc-800/50 rounded-2xl overflow-hidden shadow-2xl transition-all hover:shadow-[0_20px_40px_rgba(245,158,11,0.15)] hover:border-amber-500/40"
    >
      {/* Jackpot Badge */}
      {jackpot && (
        <div className="absolute top-0 left-0 right-0 z-30 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 py-1.5 px-2 text-center shadow-lg relative">
            <div className="flex items-center justify-center gap-1">
              <Trophy className="w-2.5 h-2.5 text-zinc-950 fill-current" />
              <span className="text-[9px] font-black text-zinc-950 uppercase tracking-[0.15em]">JACKPOT {jackpot}</span>
            </div>
            {/* Shine Animation */}
            <motion.div 
              animate={{ x: ['-100%', '200%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear", repeatDelay: 1 }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"
            />
          </div>
        </div>
      )}
      
      {/* Hot Badge */}
      {badge && (
        <div className="absolute top-3 left-3 z-30">
          <motion.div 
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex items-center gap-1 bg-gradient-to-r from-red-600 to-orange-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.6)] border border-red-400/40 backdrop-blur-sm"
          >
            <Flame className="w-2.5 h-2.5 fill-current" />
            {badge}
          </motion.div>
        </div>
      )}
      
      <Link to={path} className="block aspect-[3/4] overflow-hidden relative">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-115"
          referrerPolicy="no-referrer"
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-90" />
        <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/5 transition-colors duration-500" />
        
        {/* Play Button */}
        <div className="absolute bottom-4 right-4 z-20 w-10 h-10 bg-[#22c55e] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.4)] group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
          <Play className="w-5 h-5 text-zinc-950 fill-current ml-0.5" />
        </div>

        {/* Title */}
        <div className="absolute bottom-4 left-4 z-20">
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 duration-300">Play Now</span>
            <h3 className="text-sm font-black text-white tracking-tighter uppercase group-hover:text-[#a3e635] transition-colors duration-300">{title}</h3>
          </div>
        </div>

        {/* Corner Detail */}
        <div className="absolute top-0 right-0 p-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-5 h-5 bg-white/10 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/10">
            <span className="text-[8px] font-black text-white">G</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
