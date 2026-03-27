import { useAuth } from '../hooks/useAuth';
import { User, Mail, Shield, Calendar, LogOut, Wallet, Trophy, Star, Settings, Bell, CreditCard, Activity, ChevronRight, ExternalLink } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function Profile() {
  const { user, profile, logout } = useAuth();

  if (!user) return null;

  const stats = [
    { label: 'Total Balance', value: formatCurrency(profile?.balance || 0), icon: Wallet, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Total Wins', value: '1,284', icon: Trophy, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Win Rate', value: '64.2%', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'VIP Level', value: 'Gold Elite', icon: Star, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      {/* Header Section */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-zinc-900 border border-white/5 shadow-2xl">
        <div className="h-48 bg-gradient-to-br from-zinc-800 to-zinc-950 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-500 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
        </div>
        
        <div className="px-8 pb-8 -mt-16 relative z-10 flex flex-col md:flex-row items-end justify-between gap-6">
          <div className="flex flex-col md:flex-row items-end gap-6">
            <div className="w-32 h-32 rounded-3xl bg-zinc-950 border-4 border-zinc-900 shadow-2xl flex items-center justify-center overflow-hidden group">
              <User className="w-16 h-16 text-zinc-700 group-hover:text-amber-500 transition-colors" />
            </div>
            <div className="mb-2 space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                  {profile?.username || 'User'}
                </h1>
                <span className="px-2 py-0.5 bg-amber-500 text-zinc-950 text-[10px] font-black rounded uppercase tracking-widest">
                  VIP GOLD
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-zinc-500 text-xs font-bold uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
                <span className="w-1 h-1 rounded-full bg-zinc-800" />
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Joined {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl border border-white/5 transition-all">
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={() => logout()}
              className="flex items-center gap-2 px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all text-xs"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-zinc-900 border border-white/5 p-6 rounded-3xl space-y-4 hover:border-white/10 transition-all group"
          >
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</p>
              <h3 className="text-2xl font-black text-white tracking-tighter">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Account Overview */}
          <div className="bg-zinc-900 border border-white/5 rounded-[2rem] p-8 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                <Shield className="w-5 h-5 text-amber-500" />
                Account Security
              </h2>
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Last Login: 2 hours ago</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Two-Factor Auth', desc: 'Secure your account with 2FA', active: false, icon: Shield },
                { title: 'Login Alerts', desc: 'Email alerts for new logins', active: true, icon: Bell },
                { title: 'Withdrawal Lock', desc: 'Lock withdrawals for 24h', active: false, icon: CreditCard },
                { title: 'Session Manager', desc: 'Manage active sessions', active: true, icon: Activity },
              ].map((item) => (
                <div key={item.title} className="flex items-center justify-between p-5 bg-zinc-950 border border-white/5 rounded-2xl hover:border-amber-500/30 transition-all cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center group-hover:bg-amber-500/10 transition-colors">
                      <item.icon className="w-5 h-5 text-zinc-500 group-hover:text-amber-500" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-white">{item.title}</p>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">{item.desc}</p>
                    </div>
                  </div>
                  <div className={cn(
                    "w-10 h-5 rounded-full relative transition-colors",
                    item.active ? "bg-amber-500" : "bg-zinc-800"
                  )}>
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      item.active ? "right-1" : "left-1"
                    )} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-zinc-900 border border-white/5 rounded-[2rem] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                <Activity className="w-5 h-5 text-amber-500" />
                Recent Activity
              </h2>
              <button className="text-[10px] font-black text-amber-500 uppercase tracking-widest hover:underline">View All</button>
            </div>

            <div className="space-y-3">
              {[
                { type: 'Win', game: 'Crash', amount: '+5,200 PKR', time: '10 mins ago', status: 'success' },
                { type: 'Bet', game: 'Teen Patti', amount: '-1,000 PKR', time: '25 mins ago', status: 'neutral' },
                { type: 'Deposit', game: 'JazzCash', amount: '+10,000 PKR', time: '1 hour ago', status: 'success' },
              ].map((act, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-zinc-950/50 border border-white/5 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      act.status === 'success' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-zinc-700"
                    )} />
                    <div>
                      <p className="text-sm font-bold text-white">{act.type}: {act.game}</p>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{act.time}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "font-mono font-bold text-sm",
                    act.amount.startsWith('+') ? "text-emerald-500" : "text-zinc-400"
                  )}>
                    {act.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          {/* VIP Status Card */}
          <div className="bg-zinc-900 border border-white/5 rounded-[2rem] p-8 space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full group-hover:bg-amber-500/10 transition-colors" />
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">VIP Status</h2>
                <Star className="w-6 h-6 text-amber-500 fill-amber-500/20" />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Current Level</p>
                    <p className="text-2xl font-black text-white italic">GOLD ELITE</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Next Level</p>
                    <p className="text-sm font-black text-amber-500 italic">PLATINUM</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-zinc-500">Progress</span>
                    <span className="text-white">75%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-white/5 p-0.5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '75%' }}
                      className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.3)]" 
                    />
                  </div>
                </div>

                <p className="text-[10px] text-zinc-500 leading-relaxed font-medium text-center">
                  Bet <span className="text-white font-bold">25,000 PKR</span> more to unlock Platinum rewards and 5% extra cashback.
                </p>
              </div>

              <button className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/5 transition-all flex items-center justify-center gap-2">
                View Benefits
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Support & Help */}
          <div className="bg-zinc-900 border border-white/5 rounded-[2rem] p-8 space-y-6">
            <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">Support</h2>
            <div className="space-y-3">
              {[
                { label: 'Help Center', icon: ExternalLink },
                { label: 'Live Chat', icon: Activity },
                { label: 'Terms of Service', icon: Shield },
              ].map((item) => (
                <button key={item.label} className="w-full flex items-center justify-between p-4 bg-zinc-950 border border-white/5 rounded-2xl hover:border-white/20 transition-all group">
                  <span className="text-xs font-bold text-zinc-400 group-hover:text-white transition-colors uppercase tracking-widest">{item.label}</span>
                  <item.icon className="w-4 h-4 text-zinc-600 group-hover:text-amber-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
