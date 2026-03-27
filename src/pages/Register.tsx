import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { toast } from 'sonner';
import { Phone, Lock, User, Eye, EyeOff, Wallet, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Register() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [wallet, setWallet] = useState<'JazzCash' | 'EasyPaisa'>('JazzCash');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (phone.length < 10) {
      toast.error('Please enter a valid phone number.');
      return;
    }
    
    setLoading(true);
    
    try {
      const { data } = await api.post('/auth/register', { 
        name, 
        phone, 
        password, 
        wallet 
      });
      
      login(data.token, data);
      
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1a0a] flex flex-col items-center justify-center p-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tighter text-white flex items-center gap-1">
          WIN<span className="text-[#a3e635]">x</span><span className="text-amber-500">PKR</span>
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-[#0a1a0a] border border-amber-500/50 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <h2 className="text-xl font-black text-amber-500 text-center mb-8 uppercase tracking-widest">Register</h2>
          
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#eef2ff] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500/30 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Phone Number</label>
              <div className="flex gap-2">
                <div className="bg-[#1a2a1a] border border-zinc-800 rounded-xl px-4 py-3 text-sm font-black text-white flex items-center">
                  +92
                </div>
                <div className="relative flex-1">
                  <input
                    type="tel"
                    required
                    placeholder="3079922301"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#eef2ff] border border-zinc-800 rounded-xl py-3 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500/30 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Preferred Wallet</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setWallet('JazzCash')}
                  className={`py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                    wallet === 'JazzCash' 
                      ? 'bg-amber-500 border-amber-500 text-zinc-950' 
                      : 'bg-[#1a2a1a] border-zinc-800 text-white hover:bg-[#2a3a2a]'
                  }`}
                >
                  JazzCash
                </button>
                <button
                  type="button"
                  onClick={() => setWallet('EasyPaisa')}
                  className={`py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                    wallet === 'EasyPaisa' 
                      ? 'bg-amber-500 border-amber-500 text-zinc-950' 
                      : 'bg-[#1a2a1a] border-zinc-800 text-white hover:bg-[#2a3a2a]'
                  }`}
                >
                  EasyPaisa
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#eef2ff] border border-zinc-800 rounded-xl py-3 pl-12 pr-12 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500/30 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#eef2ff] border border-zinc-800 rounded-xl py-3 pl-12 pr-12 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500/30 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-50 text-white py-3.5 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg shadow-green-500/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Register'}
            </button>
          </form>
        </div>

        <div className="mt-8 flex gap-4">
          <Link
            to="/login"
            className="flex-1 bg-[#1a2a1a] border border-zinc-800 rounded-full py-3 text-center text-[10px] font-black text-white uppercase tracking-widest hover:bg-[#2a3a2a] transition-colors"
          >
            Login
          </Link>
          <div className="flex-1 bg-amber-500 rounded-full py-3 text-center text-[10px] font-black text-zinc-950 uppercase tracking-widest">
            Register
          </div>
        </div>
      </motion.div>
    </div>
  );
}
