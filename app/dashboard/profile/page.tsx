'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  Mail,
  Shield,
  Key,
  Clock,
  Fingerprint,
  Sparkles,
  CheckCircle,
  Lock,
} from 'lucide-react';

/**
 * Página de perfil del usuario autenticado.
 * Layout de 2 columnas en desktop: izquierda (avatar + datos) / derecha (permisos + sesión).
 * Colores vibrantes consistentes con la paleta ByteFlow (#00A3FF, #FF7A00, gradientes).
 */
export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const initials = user.name
    ?.split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const permCount = user.role?.permissions?.length ?? 0;

  return (
    <div className="space-y-6">
      {/* ═══ Header con gradiente vibrante ═══ */}
      <div className="rounded-2xl bg-gradient-to-r from-[#00A3FF] via-[#00D2FF] to-[#00A3FF] p-6 shadow-lg shadow-[#00A3FF]/20">
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <User size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Mi Perfil</h1>
            <p className="text-sm text-white/80 font-medium">Información de tu cuenta en ByteFlow POS</p>
          </div>
        </div>
      </div>

      {/* ═══ Grid 2 columnas ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ──── Columna izquierda (2/3) ──── */}
        <div className="lg:col-span-2 space-y-6">

          {/* ═══ Tarjeta de perfil con banner ═══ */}
          <div className="rounded-2xl border border-slate-200/60 bg-white shadow-lg overflow-hidden">
            {/* Banner gradiente */}
            <div className="relative h-40 bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#00A3FF]">
              {/* Patrón decorativo */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-4 right-4 h-24 w-24 rounded-full border-2 border-white/40" />
                <div className="absolute bottom-6 left-8 h-16 w-16 rounded-full border-2 border-white/30" />
                <div className="absolute top-8 left-1/2 h-8 w-8 rounded-full border border-white/20" />
              </div>

              {/* Avatar */}
              <div className="absolute -bottom-12 left-8">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] text-3xl font-extrabold text-white shadow-2xl shadow-[#00A3FF]/40 border-4 border-white">
                    {initials}
                  </div>
                  {/* Badge de estado */}
                  <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 border-2 border-white shadow-lg">
                    <CheckCircle size={14} className="text-white" />
                  </div>
                </div>
              </div>

              {/* Badge de rol en el banner */}
              <div className="absolute top-4 right-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-xs font-bold text-white uppercase tracking-wider">
                  <Shield size={12} />
                  {user.role?.name || 'Sin rol'}
                </span>
              </div>
            </div>

            {/* Info del usuario */}
            <div className="pt-16 px-8 pb-8">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{user.name}</h2>
                  <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                    <Mail size={14} className="text-[#00A3FF]" />
                    {user.email}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-extrabold uppercase tracking-wider px-4 py-2">
                  <Sparkles size={12} />
                  {user.role?.name || 'Sin rol'}
                </span>
              </div>

              {/* Stats rápidas */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
                <div className="text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00A3FF]/10 text-[#00A3FF] mx-auto mb-2">
                    <Fingerprint size={18} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID</p>
                  <p className="text-xs font-bold text-slate-700 font-mono mt-0.5">{user.id?.slice(0, 8)}...</p>
                </div>
                <div className="text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] mx-auto mb-2">
                    <Shield size={18} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Permisos</p>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">{permCount} asignados</p>
                </div>
                <div className="text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 mx-auto mb-2">
                    <CheckCircle size={18} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estado</p>
                  <p className="text-xs font-bold text-emerald-600 mt-0.5">Activo</p>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ Datos personales ═══ */}
          <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00A3FF]/10">
                <User size={14} className="text-[#00A3FF]" />
              </div>
              Datos Personales
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nombre */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-[#00A3FF]/5 to-[#00D2FF]/5 border border-[#00A3FF]/10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00A3FF] text-white shadow-lg shadow-[#00A3FF]/30">
                  <User size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#00A3FF] uppercase tracking-wider">Nombre</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{user.name}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-[#FF7A00]/5 to-[#FF9A40]/5 border border-[#FF7A00]/10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF7A00] text-white shadow-lg shadow-[#FF7A00]/30">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#FF7A00] uppercase tracking-wider">Correo</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 truncate max-w-[200px]">{user.email}</p>
                </div>
              </div>

              {/* ID */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/30">
                  <Fingerprint size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-violet-500 uppercase tracking-wider">ID de Usuario</p>
                  <p className="text-xs font-bold text-slate-900 font-mono mt-0.5">{user.id}</p>
                </div>
              </div>

              {/* Estado */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Estado</p>
                  <p className="text-sm font-bold text-emerald-600 mt-0.5">Sesión Activa</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ──── Columna derecha (1/3) ──── */}
        <div className="space-y-6">

          {/* ═══ Card de sesión ═══ */}
          <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10">
                <Clock size={14} className="text-emerald-600" />
              </div>
              Estado de Sesión
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle size={12} />
                  Conectado
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-xs font-medium text-slate-500">Rol</span>
                <span className="text-xs font-bold text-slate-900 bg-[#FF7A00]/10 text-[#FF7A00] px-2 py-0.5 rounded-full">
                  {user.role?.name}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-xs font-medium text-slate-500">Permisos</span>
                <span className="text-xs font-bold text-[#00A3FF]">{permCount}</span>
              </div>
            </div>
          </div>

          {/* ═══ Permisos ═══ */}
          {user.role?.permissions && user.role.permissions.length > 0 && (
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00A3FF]/10">
                  <Lock size={14} className="text-[#00A3FF]" />
                </div>
                Permisos Asignados
              </h3>

              <div className="space-y-2">
                {user.role.permissions.map((perm, i) => {
                  const colors = [
                    'from-[#00A3FF]/10 to-[#00D2FF]/10 border-[#00A3FF]/20 text-[#00A3FF]',
                    'from-[#FF7A00]/10 to-[#FF9A40]/10 border-[#FF7A00]/20 text-[#FF7A00]',
                    'from-violet-50 to-purple-50 border-violet-200 text-violet-600',
                    'from-emerald-50 to-green-50 border-emerald-200 text-emerald-600',
                    'from-rose-50 to-pink-50 border-rose-200 text-rose-600',
                  ];
                  const colorClass = colors[i % colors.length];

                  return (
                    <div
                      key={perm}
                      className={`flex items-center gap-3 rounded-xl bg-gradient-to-r border p-3 ${colorClass}`}
                    >
                      <CheckCircle size={12} className="shrink-0" />
                      <span className="text-xs font-bold">{perm}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══ Info de la cuenta ═══ */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-6 shadow-lg">
            <h3 className="text-sm font-extrabold text-white mb-4 flex items-center gap-2">
              <Key size={14} className="text-[#00D2FF]" />
              Seguridad
            </h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-white/70 text-xs">
                <CheckCircle size={12} className="text-emerald-400" />
                <span>Sesión activa y verificada</span>
              </div>
              <div className="flex items-center gap-3 text-white/70 text-xs">
                <CheckCircle size={12} className="text-emerald-400" />
                <span>Token JWT válido</span>
              </div>
              <div className="flex items-center gap-3 text-white/70 text-xs">
                <Lock size={12} className="text-[#00D2FF]" />
                <span>Autenticación por roles habilitada</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-[10px] text-white/40 font-mono">
                ID: {user.id}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
