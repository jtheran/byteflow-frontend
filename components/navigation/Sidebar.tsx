'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  Network,
  ShieldCheck,
  Users,
  Package,
  Warehouse,
  ShoppingCart,
  ClipboardList,
  Activity,
  Bell,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import type { AdminSidebarProps } from '@/types/navigation.types';

export default function AdminSidebar({ isOpen, setIsOpen, user }: AdminSidebarProps) {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const pathname = usePathname();

  const linkActive = 'bg-blue-600 hover:bg-blue-700 text-white transition-colors font-medium';
  const linkInactive = 'text-slate-300 hover:bg-slate-800 hover:text-white transition-colors font-medium';

  const subLinkActive = 'bg-blue-600 text-white font-medium hover:bg-blue-700';
  const subLinkInactive = 'text-slate-400 hover:bg-slate-800 hover:text-white';

  const subLink = (path: string) =>
    `flex items-center space-x-2 px-3 py-2 rounded-md text-sm transition-colors ${
      pathname === path ? subLinkActive : subLinkInactive
    }`;

  return (
    <aside
      className={`${
        isOpen ? 'w-64' : 'w-0'
      } h-screen bg-slate-900 text-white flex flex-col justify-between transition-all duration-300 overflow-hidden shrink-0`}
      aria-hidden={!isOpen}
    >
      <div className="w-64 p-4 flex flex-col h-full overflow-y-auto">
        <div className="flex-1 flex flex-col">
          {/* Logo */}
          <div className="mb-6 px-2 flex items-start justify-between">
            <div className="flex flex-col items-center w-full">
              {/* Logo de la empresa — directo sobre fondo oscuro */}
              <div className="mb-3 flex h-16 w-16 items-center justify-center">
                <Image
                  src="/logo.png"
                  alt="ByteFlow POS"
                  width={64}
                  height={64}
                  className="object-contain"
                  priority
                />
              </div>
              {/* Nombre */}
              <h1 className="text-xl font-extrabold tracking-wider text-[#FF7A00]">ByteFlow</h1>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Panel Administrativo</span>
            </div>
            {isOpen && (
              <button
                onClick={() => setIsOpen(false)}
                className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors absolute top-4 right-4"
                aria-label="Cerrar menú lateral"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Navegación */}
          <nav className="space-y-1">
            {/* Dashboard */}
            <Link
              href="/dashboard"
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg ${pathname === '/dashboard' ? linkActive : linkInactive}`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>

            {/* ── Generales (todos los roles) ── */}
            <Link href="/dashboard/products" className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg ${pathname === '/dashboard/products' ? linkActive : linkInactive}`}>
              <Package size={20} />
              <span>Productos</span>
            </Link>
            <Link href="/dashboard/inventory" className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg ${pathname === '/dashboard/inventory' ? linkActive : linkInactive}`}>
              <Warehouse size={20} />
              <span>Inventario</span>
            </Link>
            <Link href="/dashboard/sales" className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg ${pathname === '/dashboard/sales' ? linkActive : linkInactive}`}>
              <ShoppingCart size={20} />
              <span>Ventas</span>
            </Link>
            <Link href="/dashboard/notifications" className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg ${pathname === '/dashboard/notifications' ? linkActive : linkInactive}`}>
              <Bell size={20} />
              <span>Notificaciones</span>
            </Link>

            {/* ─── Menú desplegable: Administración (Solo ADMIN) ─── */}
            {user?.role?.name === 'ADMIN' && (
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

                {isAdminOpen && (
                  <div className="mt-1 ml-6 pl-4 border-l border-slate-700 space-y-1">
                    <Link href="/dashboard/admin/users" className={subLink('/dashboard/admin/users')}>
                      <Users size={16} />
                      <span>Usuarios</span>
                    </Link>
                    <Link href="/dashboard/admin/roles" className={subLink('/dashboard/admin/roles')}>
                      <ShieldCheck size={16} />
                      <span>Roles y Permisos</span>
                    </Link>
                    <Link href="/dashboard/admin/audit" className={subLink('/dashboard/admin/audit')}>
                      <ClipboardList size={16} />
                      <span>Logs de Auditoría</span>
                    </Link>
                    <Link href="/dashboard/admin/metrics" className={subLink('/dashboard/admin/metrics')}>
                      <Activity size={16} />
                      <span>Métricas del Sistema</span>
                    </Link>
                    <Link href="/dashboard/admin/queues" className={subLink('/dashboard/admin/queues')}>
                      <Network size={16} />
                      <span>Monitoreo de Colas</span>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </nav>
        </div>

        {/* Footer del Sidebar */}
        <div className="border-t border-slate-800 pt-4 px-2 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm shrink-0">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium leading-none truncate">{user?.name || 'Usuario'}</p>
            <span className="text-xs text-slate-500 truncate block">{user?.email || user?.role?.name}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
