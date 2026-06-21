'use client';

import React, { createContext, useContext, useState } from 'react';
import { logoutSubmit } from '@/services/auth.service';
import { UserSession } from '../types/auth.types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserSession | null;
  login: (userData: UserSession, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();

  // 1. 🛡️ Inicialización Síncrona y Diferida (Lazy Initialization)
  // Evaluamos el localStorage antes del primer renderizado para evitar desajustes
  const [authState, setAuthState] = useState<{ user: UserSession | null; loading: boolean }>(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('byteflow_user');
      const savedToken = localStorage.getItem('byteflow_token');
      
      if (savedUser && savedToken) {
        return { user: JSON.parse(savedUser), loading: false };
      }
    }
    // Si no hay sesión o estamos en el servidor, nace sin usuario y ya no está cargando
    return { user: null, loading: false };
  });

  const login = (userData: UserSession, accessToken: string, refreshToken: string) => {
    setAuthState({ user: userData, loading: false });
    localStorage.setItem('byteflow_token', accessToken);
    localStorage.setItem('byteflow_refresh_token', refreshToken);
    localStorage.setItem('byteflow_user', JSON.stringify(userData));
    router.push('/dashboard');
  };

  const logout = async () => {
  try {
    // 1. Avisamos al backend para que invalide los tokens y limpie Redis
    await logoutSubmit();
  } catch (err) {
    console.error('Falla en la invalidación del token en el servidor', err);
  } finally {
    // 2. Limpiamos el cliente de forma obligatoria pase lo que pase
    setAuthState({ user: null, loading: false });
    localStorage.removeItem('byteflow_token');
    localStorage.removeItem('byteflow_refresh_token');
    localStorage.removeItem('byteflow_user');
    router.push('/');
  }
};

  return (
    <AuthContext.Provider value={{ user: authState.user, login, logout, loading: authState.loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};