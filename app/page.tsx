'use client';

import React, { Suspense, useEffect, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

function LoginContent() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const searchParams = useSearchParams();
  const sessionExpired = searchParams.get('expired') === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Por favor, ingresa tus credenciales de acceso.');
      return;
    }

    try {
      setIsSubmitting(true);
      // login() llama a POST /auth/login → el backend setea cookies httpOnly →
      // luego fetch /auth/me para obtener el usuario → redirige a /dashboard
      await login(email, password);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error de conexión con el servidor.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // Fondo con imagen de supermercado optimizada vía next/image + capa oscura de contraste
    <div className="relative flex min-h-screen items-center justify-center px-4 font-sans">
      <Image
        src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop"
        alt="Interior de supermercado moderno"
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 to-slate-900/75" />

      {/* Tarjeta de login con desenfoque de cristal */}
      <div className="relative z-10 w-full max-w-md space-y-6 rounded-2xl border border-white/20 bg-white/95 p-8 shadow-2xl backdrop-blur-md">

        {/* Encabezado y LOGO */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2 select-none">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] shadow-md shadow-[#00A3FF]/30">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-5 h-5 animate-pulse">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 13.5v.75m0 0v.75m0-.75H15m1.5 0H18m-.75 3.75h.008v.008h-.008v-.008Zm.75-3h.008v.008H18V14.25Zm-2.25 0h.008v.008h-.008v-.008Zm-.75 1.5h.008v.008H15v-.008Zm1.5 0h.008v.008h-.008v-.008Zm1.5 0h.008v.008H18v-.008Zm-3 1.5h.008v.008h-.008v-.008Zm1.5 0h.008v.008h-.008v-.008Z" />
              </svg>
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
              Byte<span className="text-[#00A3FF]">Flow</span>
              <span className="ml-1 text-xs font-bold uppercase tracking-widest text-[#FF7A00] bg-[#FF7A00]/10 px-1.5 py-0.5 rounded">POS</span>
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
              Panel Administrativo
            </h1>
            <p className="text-sm text-slate-500">
              Ingresa tus credenciales para gestionar el POS
            </p>
          </div>
        </div>

        {/* Aviso de sesión expirada */}
        {!error && sessionExpired && (
          <div className="rounded-xl border border-[#00A3FF]/20 bg-[#00A3FF]/10 p-3.5 text-sm font-medium text-[#0F172A]">
            Tu sesión expiró. Por favor, inicia sesión nuevamente.
          </div>
        )}

        {/* Alerta de Error */}
        {error && (
          <div className="rounded-xl border border-[#FF7A00]/20 bg-[#FF7A00]/10 p-3.5 text-sm font-medium text-[#E65100]">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-[#0F172A]">
              Correo Electrónico
            </label>
            <div className="mt-1.5">
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="block w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[#0F172A] placeholder-slate-400 transition-all focus:border-[#00A3FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00A3FF]/20 sm:text-sm disabled:opacity-60"
                placeholder="usuario@byteflow.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-[#0F172A]">
              Contraseña
            </label>
            <div className="mt-1.5">
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="block w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[#0F172A] placeholder-slate-400 transition-all focus:border-[#00A3FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00A3FF]/20 sm:text-sm disabled:opacity-60"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full justify-center rounded-xl bg-[#00A3FF] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#00A3FF]/20 transition-all hover:bg-[#00D2FF] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A3FF] disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </div>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-400">
            ByteFlow POS &copy; {new Date().getFullYear()} - Todos los derechos reservados.
          </p>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (!mounted || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00A3FF] border-t-transparent" />
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00A3FF] border-t-transparent" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
