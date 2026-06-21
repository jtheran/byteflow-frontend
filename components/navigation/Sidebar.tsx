'use client';

import { useState } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Network, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react'; // Iconos limpios para la interfaz

export default function AdminSidebar() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  return (
    <div className="w-64 h-screen bg-slate-900 text-white p-4 flex flex-col justify-between">
      <div>
        {/* Logo / Nombre del Sistema */}
        <div className="mb-8 px-2">
          <h1 className="text-xl font-bold tracking-wider text-blue-400">ByteFlow POS</h1>
          <span className="text-xs text-slate-400 font-medium">Panel Administrativo</span>
        </div>

        {/* Navegación Principal */}
        <nav className="space-y-2">
          
          {/* 1. DASHBOARD PRINCIPAL (Ruta por defecto al loguearse) */}
          <a 
            href="/dashboard" 
            className="flex items-center space-x-3 px-3 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors font-medium"
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </a>

          {/* 2. MENÚ DESPLEGABLE: ADMINISTRACIÓN */}
          <div>
            <button 
              onClick={() => setIsAdminOpen(!isAdminOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors font-medium"
            >
              <div className="flex items-center space-x-3">
                <Settings size={20} />
                <span>Administración</span>
              </div>
              {isAdminOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {/* Sub-opciones */}
            {isAdminOpen && (
              <div className="mt-1 ml-6 pl-4 border-l border-slate-700 space-y-1">
                
                {/* Sub-opción: Colas Redis (Bull Board) */}
                <a 
                  href="/admin/queues" 
                  className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <Network size={16} />
                  <span>Monitoreo de Colas</span>
                </a>

                {/* Sub-opción: Roles y Permisos */}
                <a 
                  href="/admin/role" 
                  className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <ShieldCheck size={16} />
                  <span>Roles y Permisos</span>
                </a>

              </div>
            )}
          </div>

        </nav>
      </div>

      {/* Footer del Sidebar (Usuario Admin Logueado) */}
      <div className="border-t border-slate-800 pt-4 px-2 flex items-center space-x-3">
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm">
          A
        </div>
        <div>
          <p className="text-sm font-medium leading-none">Administrador</p>
          <span className="text-xs text-slate-500">admin@byteflow.com</span>
        </div>
      </div>
    </div>
  );
}