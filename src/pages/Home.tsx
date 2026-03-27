import { motion } from 'motion/react';
import GameCard from '../components/GameCard';
import { Trophy, Search, LayoutGrid, Flame, Table, Swords, Gamepad2, Gift, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const GAMES = [
  { title: "Aviator", image: "https://picsum.photos/seed/aviator/400/500", path: "/game/aviator", badge: "HOT", category: 'hot' },
  { title: "Crash", image: "https://picsum.photos/seed/crash/400/500", path: "/game/crash", badge: "NEW", category: 'hot' },
  { title: "Teen Patti", image: "https://picsum.photos/seed/teenpatti/400/500", path: "/game/teen-patti", badge: "HOT", category: 'table' },
  { title: "Dragon vs Tiger", image: "https://picsum.photos/seed/dragon-tiger/400/500", path: "/game/dragon-tiger", category: 'table' },
  { title: "Mines", image: "https://picsum.photos/seed/mines/400/500", path: "/game/mines", category: 'slots' },
  { title: "Roulette", image: "https://picsum.photos/seed/roulette/400/500", path: "/game/roulette", badge: "HOT", category: 'table' },
  { title: "High/Low", image: "https://picsum.photos/seed/cards/400/500", path: "/game/high-low", category: 'classic' },
  { title: "Lucky Number", image: "https://picsum.photos/seed/lucky/400/500", path: "/game/lucky-number", jackpot: "1,000,000", category: 'slots' },
  { title: "Ludo", image: "https://picsum.photos/seed/ludo/400/500", path: "/game/ludo", badge: "HOT", category: 'table' },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: LayoutGrid },
  { id: 'slots', label: 'Slots', icon: Gamepad2 },
  { id: 'hot', label: 'Hot', icon: Flame },
  { id: 'table', label: 'Table', icon: Table },
  { id: 'classic', label: 'Classic', icon: Swords },
];

const WINNERS = [
  { name: "Ali***", amount: "15,200", game: "Aviator", color: "text-[#a3e635]" },
  { name: "Fai***", amount: "8,500", game: "Mines", color: "text-amber-500" },
  { name: "Ahm***", amount: "22,000", game: "Roulette", color: "text-yellow-400" },
  { name: "Sar***", amount: "5,800", game: "High/Low", color: "text-[#a3e635]" },
  { name: "Has***", amount: "12,400", game: "Lucky Number", color: "text-amber-500" },
  { name: "Zia***", amount: "9,100", game: "Aviator", color: "text-yellow-400" },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-4 pb-12">
      {/* Jackpot Banner */}
      <section className="relative bg-zinc-950 rounded-[2.5rem] p-10 overflow-hidden border border-white/5 shadow-2xl group">
        {/* Atmospheric Background */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_30%,#f59e0b_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full group-hover:bg-amber-500/20 transition-colors duration-1000" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="h-px w-8 bg-amber-500/50" />
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em] italic">Elite Jackpot</span>
              <div className="h-px w-8 bg-amber-500/50" />
            </div>
            <div className="space-y-1">
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter italic leading-none">
                PKR 15,000,000
              </h2>
              <p className="text-sm font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Current Prize Pool</p>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-4 pt-2">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center text-[10px] font-black text-white">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                <span className="text-amber-500">1,284</span> Players active
              </p>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full animate-pulse" />
            <div className="relative w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-amber-500/20 rotate-3 group-hover:rotate-6 transition-transform duration-500">
              <Trophy className="w-12 h-12 md:w-16 md:h-16 text-zinc-950 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Decorative Progress Bar */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-900">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '65%' }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
          />
        </div>
      </section>
      
      {/* Promotions Banner */}
      <Link 
        to="/promo"
        className="block relative bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl p-4 overflow-hidden group hover:scale-[1.01] transition-transform"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[10px] font-black text-white/70 uppercase tracking-widest">Limited Time</div>
              <div className="text-lg font-black text-white uppercase italic tracking-tighter">Claim Your Welcome Bonus</div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-white font-black text-[10px] uppercase tracking-widest">
            View All
            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>

      {/* Winners Ticker */}
      <div className="bg-[#0a1a0a] py-2 overflow-hidden border-y border-zinc-800/50">
        <div className="flex animate-marquee whitespace-nowrap gap-8">
          {[...WINNERS, ...WINNERS].map((winner, i) => (
            <div key={i} className="flex items-center gap-2 text-[10px] font-bold">
              <span className={winner.color}>{winner.name}</span>
              <span className="text-zinc-500">won</span>
              <span className="text-white">PKR {winner.amount}</span>
              <span className="text-zinc-500">in {winner.game}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Categories & Search */}
      <div className="space-y-4">
        <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border",
                activeCategory === cat.id 
                  ? "bg-[#22c55e] border-[#22c55e] text-zinc-950" 
                  : "bg-[#1a2a1a] border-zinc-800 text-zinc-400 hover:text-white"
              )}
            >
              <cat.icon className="w-3 h-3" />
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Enter the game name here"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1a2a1a] border border-zinc-800 rounded-full py-3 pl-12 pr-4 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#22c55e] transition-colors"
          />
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {GAMES.filter(g => {
          const matchesSearch = g.title.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory = activeCategory === 'all' || g.category === activeCategory || (activeCategory === 'hot' && g.badge === 'HOT');
          return matchesSearch && matchesCategory;
        }).map((game, i) => (
          <motion.div
            key={game.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <GameCard {...game} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
