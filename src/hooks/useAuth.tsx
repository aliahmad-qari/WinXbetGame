import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import api from '../lib/api';

export interface UserProfile {
  _id: string;
  phone: string;
  name: string;
  wallet: string;
  balance: number;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: UserProfile | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (token: string, userData: UserProfile) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const { data } = await api.get('/auth/profile');
      setUser(data);
    } catch (error) {
      console.error('Failed to fetch profile', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    
    // Poll for balance updates
    const interval = setInterval(() => {
      if (localStorage.getItem('token')) {
        api.get('/wallet/balance').then(({ data }) => {
          setUser(prev => prev ? { ...prev, balance: data.balance } : prev);
        }).catch(() => {});
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const login = (token: string, userData: UserProfile) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, profile: user, loading, login, logout, refreshProfile: fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
