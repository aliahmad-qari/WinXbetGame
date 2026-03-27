import { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Wallet from './pages/Wallet';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import Promo from './pages/Promo';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import Aviator from './pages/games/Aviator';
import TeenPatti from './pages/games/TeenPatti';
import DragonTiger from './pages/games/DragonTiger';
import Mines from './pages/games/Mines';
import Roulette from './pages/games/Roulette';
import HighLow from './pages/games/HighLow';
import LuckyNumber from './pages/games/LuckyNumber';
import Ludo from './pages/games/Ludo';
import Crash from './pages/games/Crash';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">Loading...</div>;

  if (profile?.role !== 'admin') return <Navigate to="/" />;

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Toaster position="top-center" richColors theme="dark" />
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/wallet" element={<ProtectedRoute><Layout><Wallet /></Layout></ProtectedRoute>} />
        <Route path="/deposit" element={<ProtectedRoute><Layout><Deposit /></Layout></ProtectedRoute>} />
        <Route path="/withdraw" element={<ProtectedRoute><Layout><Withdraw /></Layout></ProtectedRoute>} />
        <Route path="/promo" element={<Layout><Promo /></Layout>} />
        <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
        <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><Layout><AdminPanel /></Layout></AdminRoute>} />

        {/* Games */}
        <Route path="/game/aviator" element={<Layout><Aviator /></Layout>} />
        <Route path="/game/teen-patti" element={<Layout><TeenPatti /></Layout>} />
        <Route path="/game/dragon-tiger" element={<Layout><DragonTiger /></Layout>} />
        <Route path="/game/mines" element={<Layout><Mines /></Layout>} />
        <Route path="/game/roulette" element={<Layout><Roulette /></Layout>} />
        <Route path="/game/high-low" element={<Layout><HighLow /></Layout>} />
        <Route path="/game/lucky-number" element={<Layout><LuckyNumber /></Layout>} />
        <Route path="/game/ludo" element={<Layout><Ludo /></Layout>} />
        <Route path="/game/crash" element={<Layout><Crash /></Layout>} />
      </Routes>
    </AuthProvider>
    </Router >
  );
}
