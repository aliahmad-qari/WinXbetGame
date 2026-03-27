import { Trophy, Medal, Crown, Star, TrendingUp, Gamepad2, User, Search as SearchIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, useMemo } from 'react';
import api from '../lib/api';
import { formatCurrency, cn } from '../lib/utils';

interface LeaderboardEntry {
  uid: string;
  displayName: string;
  totalWinnings: number;
  totalGames: number;
  biggestWin: number;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const { data } = await api.get('/game/leaderboard');
        setEntries(data);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
    const interval = setInterval(loadLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => 
      entry.displayName && entry.displayName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [entries, searchQuery]);

  const topThree = useMemo(() => filteredEntries.slice(0, 3), [filteredEntries]);
  const others = useMemo(() => filteredEntries.slice(3, 20), [filteredEntries]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-8 px-4">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-xs font-black uppercase tracking-widest"
        >
          <Trophy className="w-4 h-4" />
          Hall of Fame
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">
          Global <span className="text-amber-500">Leaderboard</span>
        </h1>
        <p className="text-zinc-500 max-w-2xl mx-auto text-lg">
          Behold the elite players of EliteBet. The top winners across all games, updated in real-time.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-md mx-auto relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
        <input
          type="text"
          placeholder="Search players by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/50 transition-all shadow-2xl"
        />
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pt-12">
        {/* 2nd Place */}
        {topThree[1] && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="order-2 md:order-1 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center space-y-6 relative group hover:border-zinc-700 transition-all"
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-zinc-400 rounded-xl flex items-center justify-center shadow-lg transform -rotate-6">
              <Medal className="w-6 h-6 text-zinc-900" />
            </div>
            <div className="space-y-2">
              <div className="w-20 h-20 bg-zinc-800 rounded-full mx-auto flex items-center justify-center border-4 border-zinc-700">
                <User className="w-10 h-10 text-zinc-500" />
              </div>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter truncate">
                {topThree[1].displayName}
              </h3>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Winnings</p>
              <p className="text-2xl font-black text-zinc-300 font-mono">{formatCurrency(topThree[1].totalWinnings)}</p>
            </div>
            <div className="pt-4 border-t border-zinc-800 flex justify-around text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <span>{topThree[1].totalGames} Games</span>
              <span>2nd Place</span>
            </div>
          </motion.div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="order-1 md:order-2 bg-zinc-900 border-2 border-amber-500/50 rounded-3xl p-10 text-center space-y-8 relative group shadow-[0_0_50px_rgba(245,158,11,0.1)] scale-110 z-10"
          >
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-amber-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.4)] transform rotate-12">
              <Crown className="w-12 h-12 text-zinc-950" />
            </div>
            <div className="space-y-3">
              <div className="w-24 h-24 bg-amber-500/10 rounded-full mx-auto flex items-center justify-center border-4 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                <User className="w-12 h-12 text-amber-500" />
              </div>
              <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter truncate">
                {topThree[0].displayName}
              </h3>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Grand Champion</p>
              <p className="text-4xl font-black text-white font-mono tracking-tighter">{formatCurrency(topThree[0].totalWinnings)}</p>
            </div>
            <div className="pt-4 border-t border-zinc-800 flex justify-around text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              <span>{topThree[0].totalGames} Games</span>
              <span className="text-amber-500">1st Place</span>
            </div>
          </motion.div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="order-3 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center space-y-6 relative group hover:border-zinc-700 transition-all"
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-orange-800 rounded-xl flex items-center justify-center shadow-lg transform rotate-6">
              <Star className="w-6 h-6 text-orange-200" />
            </div>
            <div className="space-y-2">
              <div className="w-20 h-20 bg-zinc-800 rounded-full mx-auto flex items-center justify-center border-4 border-orange-900/50">
                <User className="w-10 h-10 text-zinc-500" />
              </div>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter truncate">
                {topThree[2].displayName}
              </h3>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Winnings</p>
              <p className="text-2xl font-black text-orange-400 font-mono">{formatCurrency(topThree[2].totalWinnings)}</p>
            </div>
            <div className="pt-4 border-t border-zinc-800 flex justify-around text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <span>{topThree[2].totalGames} Games</span>
              <span>3rd Place</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/50 border-b border-zinc-800">
                <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Rank</th>
                <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Player</th>
                <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Winnings</th>
                <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Biggest Win</th>
                <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Games</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {others.length === 0 && topThree.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-zinc-500 font-bold uppercase tracking-widest">
                    No winners yet. Be the first!
                  </td>
                </tr>
              ) : (
                others.map((entry, index) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    key={entry.uid} 
                    className="hover:bg-zinc-800/30 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <span className="text-lg font-black text-zinc-600 group-hover:text-amber-500 transition-colors">#{index + 4}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 border border-zinc-700">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-bold text-white uppercase tracking-tight">{entry.displayName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-black text-green-500 font-mono">{formatCurrency(entry.totalWinnings)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-amber-500 font-mono">{formatCurrency(entry.biggestWin)}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Gamepad2 className="w-4 h-4" />
                        <span className="text-xs font-bold">{entry.totalGames}</span>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl p-12 text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="relative z-10 space-y-4">
          <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none">
            Ready to join the <br /> <span className="text-amber-500">Elite?</span>
          </h2>
          <p className="text-zinc-500 max-w-md mx-auto">
            Start playing now and climb your way to the top of the leaderboard. Big wins are just a click away!
          </p>
          <div className="pt-4">
            <button className="bg-white hover:bg-amber-500 text-zinc-950 px-12 py-4 rounded-2xl font-black text-lg uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-2xl">
              Play Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
