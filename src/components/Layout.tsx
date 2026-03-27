import { ReactNode } from 'react';
import { Shield } from 'lucide-react';
import Navbar from './Navbar';
import BottomNav from './BottomNav';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-amber-500/30 selection:text-amber-500 pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-4">
        {children}
      </main>
      <BottomNav />
      
      <footer className="mt-auto border-t border-white/5 bg-zinc-950 pt-20 pb-10 px-6 hidden md:block">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-16">
          <div className="md:col-span-5 space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[1rem] flex items-center justify-center shadow-2xl shadow-amber-500/20">
                <span className="text-zinc-950 font-black text-xl tracking-tighter">EB</span>
              </div>
              <div>
                <span className="text-3xl font-black tracking-tighter text-white uppercase italic leading-none">ELITE<span className="text-amber-500">BET</span></span>
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mt-1">The Gold Standard of Gaming</p>
              </div>
            </div>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-md font-medium">
              EliteBet is the world's most prestigious online gaming destination. We provide a curated selection of elite titles, 
              unrivaled security protocols, and a commitment to excellence that defines the modern high-roller experience.
            </p>
            <div className="flex gap-4">
              {['Twitter', 'Telegram', 'Discord', 'Instagram'].map(social => (
                <a key={social} href="#" className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 hover:text-amber-500 hover:border-amber-500/50 transition-all duration-300">
                  <span className="sr-only">{social}</span>
                  <div className="w-5 h-5 bg-current rounded-sm opacity-20" />
                </a>
              ))}
            </div>
          </div>
          
          <div className="md:col-span-2">
            <h4 className="text-white font-black mb-8 text-[10px] uppercase tracking-[0.3em] italic">Gaming</h4>
            <ul className="space-y-4 text-zinc-500 text-xs font-bold uppercase tracking-widest">
              <li><a href="/game/aviator" className="hover:text-white transition-colors flex items-center gap-2">Aviator <span className="text-[8px] bg-amber-500 text-zinc-950 px-1.5 py-0.5 rounded font-black">HOT</span></a></li>
              <li><a href="/game/mines" className="hover:text-white transition-colors">Mines Hunter</a></li>
              <li><a href="/game/roulette" className="hover:text-white transition-colors">Roulette</a></li>
              <li><a href="/game/dragon-tiger" className="hover:text-white transition-colors">Dragon Tiger</a></li>
              <li><a href="/game/teen-patti" className="hover:text-white transition-colors">Teen Patti</a></li>
              <li><a href="/game/crash" className="hover:text-white transition-colors flex items-center gap-2">Crash <span className="text-[8px] bg-white text-zinc-950 px-1.5 py-0.5 rounded font-black">NEW</span></a></li>
            </ul>
          </div>
          
          <div className="md:col-span-2">
            <h4 className="text-white font-black mb-8 text-[10px] uppercase tracking-[0.3em] italic">Platform</h4>
            <ul className="space-y-4 text-zinc-500 text-xs font-bold uppercase tracking-widest">
              <li><a href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</a></li>
              <li><a href="/promo" className="hover:text-white transition-colors">Promotions</a></li>
              <li><a href="/deposit" className="hover:text-white transition-colors">Deposit</a></li>
              <li><a href="/withdraw" className="hover:text-white transition-colors">Withdraw</a></li>
              <li><a href="/profile" className="hover:text-white transition-colors">My Profile</a></li>
              <li><a href="/wallet" className="hover:text-white transition-colors">History</a></li>
            </ul>
          </div>
          
          <div className="md:col-span-3">
            <h4 className="text-white font-black mb-8 text-[10px] uppercase tracking-[0.3em] italic">Legal & Support</h4>
            <ul className="space-y-4 text-zinc-500 text-xs font-bold uppercase tracking-widest">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Live Concierge</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Responsible Gaming</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-10 border-t border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex flex-wrap justify-center gap-10 opacity-20 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
              <div className="h-8 w-24 bg-zinc-800 rounded-lg" />
              <div className="h-8 w-28 bg-zinc-800 rounded-lg" />
              <div className="h-8 w-20 bg-zinc-800 rounded-lg" />
              <div className="h-8 w-24 bg-zinc-800 rounded-lg" />
            </div>
            <div className="flex flex-col items-center md:items-end gap-3 text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em]">
              <p>© 2026 ELITEBET LUXURY CASINO. ALL RIGHTS RESERVED.</p>
              <div className="flex gap-6">
                <span className="flex items-center gap-2"><Shield className="w-3 h-3" /> Licensed & Regulated</span>
                <span className="text-red-500/40">Strictly 18+ Only</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
