'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { ShieldCheck, Users, Plus, Search, Loader2 } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { Role } from '@/types/dashboard.types';

/**
 * Página de administración de Roles y Permisos.
 * Solo accesible para el rol ADMIN.
 *
 * Endpoints esperados:
 * - GET /admin/roles → lista de roles
 * - POST /admin/roles → crear rol
 * - PUT /admin/roles/:id → editar rol
 * - DELETE /admin/roles/:id → eliminar rol
 */
export default function RolesPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <RolesContent />
    </ProtectedRoute>
  );
}

function RolesContent() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/admin/roles');
      setRoles(response.data.data ?? response.data);
    } catch (err: unknown) {
      console.error('Error al cargar roles:', err);
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(message || 'No se pudieron cargar los roles. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchRoles();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchRoles]);

  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ── Estado de carga ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando roles y permisos...</p>
      </div>
    );
  }

  // ── Estado de error ──
  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button
          onClick={fetchRoles}
          className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Roles y Permisos</h1>
            <p className="text-xs text-slate-400">
              Administra los roles del sistema y sus permisos de acceso.
            </p>
          </div>
        </div>

        <button className="inline-flex items-center gap-2 rounded-xl bg-[#00A3FF] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#00A3FF]/20 transition-all hover:bg-[#00D2FF] active:scale-[0.98]">
          <Plus size={16} />
          Nuevo Rol
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          placeholder="Buscar roles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
        />
      </div>

      {/* Tabla de roles */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {filteredRoles.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="mx-auto text-slate-300" size={40} />
            <p className="text-sm font-medium text-slate-500">
              {searchTerm ? 'No se encontraron roles con ese criterio.' : 'No hay roles registrados.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">
                    Rol
                  </th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">
                    Descripción
                  </th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">
                    Permisos
                  </th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">
                    Usuarios
                  </th>
                  <th className="px-5 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoles.map((role) => (
                  <tr key={role.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 font-bold text-xs">
                          {role.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-900">{role.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-500 max-w-xs truncate">
                      {role.description}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.slice(0, 3).map((perm) => (
                          <span
                            key={perm}
                            className="inline-block rounded-full bg-blue-50 text-blue-700 text-xs font-medium px-2 py-0.5"
                          >
                            {perm}
                          </span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className="inline-block rounded-full bg-slate-100 text-slate-500 text-xs font-medium px-2 py-0.5">
                            +{role.permissions.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center justify-center h-6 min-w-[1.5rem] rounded-full bg-slate-100 text-slate-700 text-xs font-bold px-2">
                        {role.userCount}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button className="text-xs font-semibold text-[#00A3FF] hover:text-[#00D2FF] transition-colors">
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
