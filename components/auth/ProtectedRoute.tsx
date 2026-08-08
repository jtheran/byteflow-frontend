'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

/**
 * Guard de autorización por roles.
 *
 * - La autenticación la cubre `proxy.ts` (server-side, middleware).
 * - Este componente valida roles mientras AuthContext carga el perfil.
 * - NO usa useEffect para redirects (evita cascading renders).
 */
export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  /** ¿El usuario tiene el rol permitido? */
  const roleAllowed = useMemo(() => {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    if (!user?.role?.name) return false;
    return allowedRoles.includes(user.role.name);
  }, [user, allowedRoles]);

  // ── Estados de render ──

  // 1. Cargando sesión → spinner
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00A3FF] border-t-transparent" />
      </div>
    );
  }

  // 2. Sin usuario (sesión expiró) → mostrar pantalla de error con botón
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Sesión expirada</h2>
          <p className="text-sm text-slate-500">Tu sesión ya no es válida. Inicia sesión nuevamente.</p>
          <button
            onClick={() => router.push('/')}
            className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors"
          >
            Ir al Login
          </button>
        </div>
      </div>
    );
  }

  // 3. Rol no permitido → pantalla de error
  if (!roleAllowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Acceso no autorizado</h2>
          <p className="text-sm text-slate-500">No tienes permisos para ver esta sección.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors"
          >
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

  // 4. Todo ok → renderizar children
  return <>{children}</>;
}
