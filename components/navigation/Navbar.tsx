'use client';

import React, { useState, useEffect, useRef } from 'react';
import { UserSession } from '@/types/auth.types';

interface NavbarProps {
  toggleSidebar: () => void;
  user: UserSession | null;
  onLogout: () => void;
}

export default function Navbar({ toggleSidebar, user, onLogout }: NavbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 🛡️ Cerrar el menú si el usuario hace clic en cualquier otra parte de la pantalla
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
      {/* Botón de hamburguesa lateral */}
      <button 
        onClick={toggleSidebar} 
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 transition-colors"
      >
        ☰
      </button>

      {/* Contenedor del Perfil + Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-slate-50 transition-all focus:outline-none"
        >
          {/* Avatar con Inicial */}
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] text-sm font-bold text-white shadow-sm">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          
          <div className="text-left hidden sm:block">
            <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">{user?.role?.name}</p>
          </div>

          {/* Flecha indicadora */}
          <span className={`text-xs text-slate-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {/* 🎛️ MENÚ DESPLEGABLE (Dropdown) */}
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
            
            {/* Cabecera informativa dentro del menú (para móviles) */}
            <div className="px-3 py-2 border-b border-slate-50 sm:hidden">
              <p className="text-sm font-bold text-slate-900">{user?.name}</p>
              <p className="text-xs text-[#FF7A00] font-semibold uppercase">{user?.role?.name}</p>
            </div>

            {/* Opción 1: Ver Perfil */}
            <button 
              onClick={() => {
                setIsDropdownOpen(false);
                // Aquí puedes redirigir usando un router.push('/dashboard/profile') en el futuro
                alert('Módulo de perfil en desarrollo'); 
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 text-left"
            >
              👤 Ver mi Perfil
            </button>

            {/* Separador */}
            <div className="my-1 border-t border-slate-100" />

            {/* Opción 2: Cerrar Sesión */}
            <button 
              onClick={() => {
                setIsDropdownOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 text-left"
            >
              🚪 Cerrar Sesión
            </button>

          </div>
        )}
      </div>
    </header>
  );
}