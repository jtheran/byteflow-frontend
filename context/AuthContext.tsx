'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loginSubmit, logoutSubmit, getProfile } from '@/services/auth.service';
import type { UserSession } from '../types/auth.types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserSession | null;
  /** Llama a POST /auth/login, guarda tokens y redirige a /dashboard */
  login: (email: string, password: string) => Promise<void>;
  /** Llama a GET /auth/logout, limpia tokens y redirige al login */
  logout: () => Promise<void>;
  /** true mientras se verifica la sesión activa */
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Verificar sesión activa al montar ────────────────────────────────
  // Si hay access_token en localStorage, intentamos obtener el perfil.
  // Si el access_token expiró, el interceptor de apiClient intentará
  // refresh automáticamente antes de que lleguemos aquí.
  useEffect(() => {
    let cancelled = false;

    const checkSession = async () => {
      const accessToken = localStorage.getItem('byteflow_access_token');
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await getProfile();
        if (!cancelled) setUser(response.data.user);
      } catch {
        // Token inválido o refresh falló → user queda null
        localStorage.removeItem('byteflow_access_token');
        localStorage.removeItem('byteflow_refresh_token');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    checkSession();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      // loginSubmit guarda tokens en localStorage
      const response = await loginSubmit(email, password);
      setUser(response.data.user);
      setLoading(false);
      router.push('/dashboard');
    },
    [router]
  );

  const logout = useCallback(async () => {
    // logoutSubmit llama GET /auth/logout + limpia localStorage
    await logoutSubmit();
    setUser(null);
    setLoading(false);
    router.push('/');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};
