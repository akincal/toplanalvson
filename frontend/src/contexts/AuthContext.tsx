import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType, RegisterData } from '../types';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const updateStoredUser = (nextUser: User) => {
    setUser(nextUser);
    localStorage.setItem('user', JSON.stringify(nextUser));
  };

  const clearStoredSession = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const refreshProfile = async () => {
    const activeToken = token || localStorage.getItem('token');
    if (!activeToken) {
      return;
    }

    try {
      const profile = await apiService.getProfile();
      updateStoredUser(profile);
    } catch {
      clearStoredSession();
    }
  };

  useEffect(() => {
    let isMounted = true;
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        setUser(parsedUser);
      } catch {
        localStorage.removeItem('user');
      }
      apiService
        .getProfile()
        .then((profile) => {
          if (!isMounted) {
            return;
          }
          updateStoredUser(profile);
        })
        .catch(() => {
          if (!isMounted) {
            return;
          }
          clearStoredSession();
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }

    setLoading(false);
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await apiService.login(email, password);

      setToken(response.token);
      localStorage.setItem('token', response.token);
      updateStoredUser(response.user);

      toast.success('Giris basarili!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Giris basarisiz';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setLoading(true);
      const sanitizedData: RegisterData = {
        ...userData,
        phone: userData.phone?.trim() ? userData.phone.trim() : undefined
      };
      const response = await apiService.register(sanitizedData);

      setToken(response.token);
      localStorage.setItem('token', response.token);
      updateStoredUser(response.user);

      toast.success('Kayit basarili!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Kayit basarisiz';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearStoredSession();
    toast.success('Cikis yapildi');
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    updateStoredUser,
    refreshProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
