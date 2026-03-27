import { Gift, Sparkles, Zap, Trophy, Star, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

const PROMOS = [
  {
    id: 1,
    title: "Welcome Bonus",
    description: "Get 100% extra on your first deposit up to 50,000 PKR.",
    code: "WELCOME100",
    icon: Star,
    color: "from-amber-500 to-orange-600",
    badge: "New Players",
    bonus: 500 // Demo bonus amount
  },
  {
    id: 2,
    title: "Daily Cashback",
    description: "Get 10% of your daily losses back every morning at 9 AM.",
    code: "CASHBACK10",
    icon: Zap,
    color: "from-blue-500 to-indigo-600",
    badge: "Daily",
    bonus: 100
  },
  {
    id: 3,
    title: "Weekend Reload",
    description: "Deposit on Saturday or Sunday and get a 50% reload bonus.",
    code: "WEEKEND50",
    icon: Sparkles,
    color: "from-purple-500 to-pink-600",
    badge: "Weekend Only",
    bonus: 250
  },
  {
    id: 4,
    title: "High Roller VIP",
    description: "Special rewards and higher limits for our most dedicated players.",
    code: "VIPELITE",
    icon: Trophy,
    color: "from-yellow-400 to-amber-600",
    badge: "VIP",
    bonus: 1000
  }
];

export default function Promo() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleClaim = async (promoId: number, bonus: number, title: string) => {
    if (!user || !profile) {
      toast.error("Please login to claim promotions.");
      navigate('/login');
      return;
    }

    const claimedPromos = profile.claimedPromos || [];
    if (claimedPromos.includes(promoId)) {
      toast.info("You have already claimed this promotion.");
      return;
    }

    try {
      await api.post('/wallet/promo', { promoId, bonus });

      toast.success(`${title} Claimed!`, {
        description: `PKR ${bonus} has been added to your balance.`,
        duration: 5000
      });
      // Optionally trigger refreshProfile if we abstracted it to Promo
    } catch (error: any) {
      console.error("Claim error:", error);
      toast.error(error.response?.data?.message || "Failed to claim promotion.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-8 px-4">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-xs font-black uppercase tracking-widest"
        >
          <Gift className="w-4 h-4" />
          Exclusive Offers
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">
          Promotions & <span className="text-amber-500">Bonuses</span>
        </h1>
        <p className="text-zinc-500 max-w-2xl mx-auto text-lg">
          Boost your bankroll with our exclusive rewards. Claim your bonus today and increase your chances of hitting the jackpot!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PROMOS.map((promo, index) => {
          const isClaimed = profile?.claimedPromos?.includes(promo.id);
          
          return (
            <motion.div
              key={promo.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-zinc-900 border border-zinc-800 rounded-3xl p-8 overflow-hidden hover:border-amber-500/50 transition-all"
            >
              <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${promo.color} opacity-[0.03] blur-3xl group-hover:opacity-[0.07] transition-opacity`} />
              
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <div className={`w-16 h-16 bg-gradient-to-br ${promo.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <promo.icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="px-3 py-1 bg-zinc-950 border border-zinc-800 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                    {promo.badge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">{promo.title}</h3>
                  <p className="text-zinc-500 leading-relaxed">{promo.description}</p>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between group-hover:border-zinc-700 transition-colors">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Promo Code</span>
                    <span className="text-lg font-black text-amber-500 font-mono">{promo.code}</span>
                  </div>
                  <button 
                    onClick={() => handleClaim(promo.id, promo.bonus, promo.title)}
                    disabled={isClaimed}
                    className={cn(
                      "h-full px-8 py-4 sm:py-0 font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2",
                      isClaimed 
                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                        : "bg-white hover:bg-amber-500 text-zinc-950"
                    )}
                  >
                    {isClaimed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Claimed
                      </>
                    ) : (
                      "Claim"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-amber-500 rounded-3xl p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-4xl font-black text-zinc-950 uppercase italic tracking-tighter leading-none">
              Want more <br /> rewards?
            </h2>
            <p className="text-zinc-950/70 font-bold">
              Join our Telegram channel for daily secret promo codes and giveaways!
            </p>
          </div>
          <button 
            onClick={() => toast.info("Telegram channel link coming soon!")}
            className="bg-zinc-950 text-white px-12 py-5 rounded-2xl font-black text-xl uppercase tracking-tighter hover:scale-105 transition-transform shadow-2xl"
          >
            Join Telegram
          </button>
        </div>
      </div>
    </div>
  );
}
