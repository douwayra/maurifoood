import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';
import type { User } from '../types';

interface AuthContextProps {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginAsRole: (role: 'client' | 'restaurant_owner' | 'driver' | 'admin') => Promise<User>;
  register: (name: string, email: string, password: string, passwordConfirmation: string, phone: string, role: string) => Promise<any>;
  verifyEmailCode: (email: string, code: string) => Promise<User>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(sessionStorage.getItem('maurifood_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
        } catch (err) {
          console.error('Erreur de chargement du profil :', err);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: loggedUser, token: userToken } = res.data;
      
      sessionStorage.setItem('maurifood_token', userToken);
      setToken(userToken);
      setUser(loggedUser);
      setLoading(false);
      return loggedUser;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Connexion instantanée facilitée pour le switch du mode démo
  const loginAsRole = async (role: 'client' | 'restaurant_owner' | 'driver' | 'admin'): Promise<User> => {
    let email = '';
    if (role === 'client') email = 'mariem@gmail.com';
    else if (role === 'restaurant_owner') email = 'owner.aminata@maurifood.mr';
    else if (role === 'driver') email = 'ahmed.driver@maurifood.mr';
    else if (role === 'admin') email = 'admin@maurifood.mr';

    return login(email, 'password');
  };

  const register = async (name: string, email: string, password: string, passwordConfirmation: string, phone: string, role: string): Promise<any> => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
        phone,
        role
      });

      if (res.data.token && res.data.user) {
        const { user: registeredUser, token: userToken } = res.data;
        sessionStorage.setItem('maurifood_token', userToken);
        setToken(userToken);
        setUser(registeredUser);
      }
      setLoading(false);
      return res.data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const verifyEmailCode = async (email: string, code: string): Promise<User> => {
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-email', { email, code });
      const { user: verifiedUser, token: userToken } = res.data;
      
      sessionStorage.setItem('maurifood_token', userToken);
      setToken(userToken);
      setUser(verifiedUser);
      setLoading(false);
      return verifiedUser;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (err) {
      console.warn('Erreur déconnexion serveur :', err);
    } finally {
      sessionStorage.removeItem('maurifood_token');
      setToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, loginAsRole, register, verifyEmailCode, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};
