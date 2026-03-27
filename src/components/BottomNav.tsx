import { Home, Wallet, ArrowDownCircle, Gift, User, Trophy } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function BottomNav() {
  const location = useLocation();
  
  const navItems = [
    { label: 'Games', icon: Home, path: '/' },
    { label: 'Leaderboard', icon: Trophy, path: '/leaderboard' },
    { label: 'Promo', icon: Gift, path: '/promo' },
    { label: 'Profile', icon: User, path: '/profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0a1a0a] border-t border-zinc-800 z-50 md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path.includes('?') && location.pathname + location.search === item.path);
          return (
            <Link
              key={item.label}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-full h-full transition-colors",
                isActive ? "text-[#a3e635]" : "text-zinc-500"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive && "fill-current")} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
