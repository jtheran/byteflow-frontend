'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Bell } from 'lucide-react';
import type { NavbarProps } from '@/types/navigation.types';
import { getUnreadCount } from '@/services/notification.service';

/** Mapa de rutas a nombres de vista */
const VIEW_NAMES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/products': 'Productos',
  '/dashboard/inventory': 'Inventario',
  '/dashboard/sales': 'Ventas',
  '/dashboard/notifications': 'Notificaciones',
  '/dashboard/profile': 'Mi Perfil',
  '/dashboard/admin/users': 'Usuarios',
  '/dashboard/admin/roles': 'Roles y Permisos',
  '/dashboard/admin/audit': 'Logs de Auditoría',
  '/dashboard/admin/metrics': 'Métricas del Sistema',
  '/dashboard/admin/queues': 'Monitoreo de Colas',
};

const getViewName = (pathname: string) => {
  if (VIEW_NAMES[pathname]) return VIEW_NAMES[pathname];
  const sorted = Object.keys(VIEW_NAMES).sort((a, b) => b.length - a.length);
  return sorted.find((route) => pathname.startsWith(route))?.split('/').pop() || 'Dashboard';
};

export default function Navbar({ toggleSidebar, user, onLogout }: NavbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const viewName = getViewName(pathname);

  /** Carga el contador de no leídas */
  const fetchUnread = useCallback(async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch {
      // Silencioso — no romper la UI por un badge
    }
  }, []);

  // Polling cada 30s para mantener actualizado el badge
  useEffect(() => {
    const t = setTimeout(() => { void fetchUnread(); }, 0);
    const interval = setInterval(() => { void fetchUnread(); }, 30000);
    return () => { clearTimeout(t); clearInterval(interval); };
  }, [fetchUnread]);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm relative z-30">
      {/* Lado izquierdo: Hamburguesa + Nombre de vista */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 transition-colors"
        >
          ☰
        </button>
        <div className="flex items-center gap-2">
          <div className="h-6 w-1 rounded-full bg-[#00A3FF]" />
          <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">{viewName}</h2>
        </div>
      </div>

      {/* Lado derecho: Notificaciones + Perfil */}
      <div className="flex items-center gap-3">
        {/* Campana de notificaciones */}
        <button
          onClick={() => router.push('/dashboard/notifications')}
          className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          title="Notificaciones"
        >
          <Bell size={20} />
          <span className={`absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-extrabold shadow-sm ${
            unreadCount > 0
              ? 'bg-[#FF7A00] text-white shadow-[#FF7A00]/30'
              : 'bg-slate-200 text-slate-500'
          }`}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        </button>

        {/* Perfil + Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-slate-50 transition-all focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] text-sm font-bold text-white shadow-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">{user?.role?.name}</p>
            </div>

            <span className={`text-xs text-slate-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
              <div className="px-3 py-2 border-b border-slate-50 sm:hidden">
                <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                <p className="text-xs text-[#FF7A00] font-semibold uppercase">{user?.role?.name}</p>
              </div>

              <button
                onClick={() => { setIsDropdownOpen(false); router.push('/dashboard/profile'); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 text-left"
              >
                👤 Ver mi Perfil
              </button>

              <button
                onClick={() => { setIsDropdownOpen(false); router.push('/dashboard/notifications'); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 text-left"
              >
                🔔 Notificaciones
                <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  unreadCount > 0
                    ? 'bg-[#FF7A00] text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {unreadCount}
                </span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                onClick={() => { setIsDropdownOpen(false); onLogout(); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 text-left"
              >
                🚪 Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
