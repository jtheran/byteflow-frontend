'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[]; // Ej: ['ADMIN', 'CASHIER']
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Si el contexto aún está evaluando (en caso de estados de carga asíncronos futuros)
    if (loading) return;

    // 1. Validar Autenticación: Si no hay un usuario en sesión, redirigir al login
    if (!user) {
      router.push('/');
      return;
    }

    // 2. Validar Autorización basada en Roles (Accediendo correctamente a user.role.name)
    if (allowedRoles && user.role?.name) {
      const hasRequiredRole = allowedRoles.includes(user.role.name);
      
      if (!hasRequiredRole) {
        router.push('/dashboard'); // O a una sub-ruta de '/unauthorized' si la tienes configurada
      }
    }
  }, [user, loading, allowedRoles, router]);

  // Mientras se verifica el estado o si el usuario no cumple los requisitos, mostramos un Spinner limpio corporativo
  if (loading || !user || (allowedRoles && user.role?.name && !allowedRoles.includes(user.role.name))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00A3FF] border-t-transparent" />
      </div>
    );
  }

  // Si pasa todas las validaciones de seguridad, renderiza la vista solicitada
  return <>{children}</>;
}