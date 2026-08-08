'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { Users, Plus, Search, Loader2, Mail, Shield } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { UserItem } from '@/types/dashboard.types';

/**
 * Página de gestión de usuarios.
 * Endpoints esperados: GET /admin/users, POST /admin/users, PUT /admin/users/:id, DELETE /admin/users/:id
 */
export default function UsersPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <UsersContent />
    </ProtectedRoute>
  );
}

function UsersContent() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/admin/users');
      setUsers(response.data.data ?? response.data);
    } catch (err: unknown) {
      console.error('Error al cargar usuarios:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchUsers(); }, 0);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando usuarios...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={fetchUsers} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Users size={22} /></div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Gestión de Usuarios</h1>
            <p className="text-xs text-slate-400">Administra los usuarios del sistema y sus accesos.</p>
          </div>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#00A3FF] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#00A3FF]/20 transition-all hover:bg-[#00D2FF] active:scale-[0.98]">
          <Plus size={16} /> Nuevo Usuario
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          placeholder="Buscar por nombre, email o rol..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="mx-auto text-slate-300" size={40} />
            <p className="text-sm font-medium text-slate-500">
              {searchTerm ? 'No se encontraron usuarios.' : 'No hay usuarios registrados.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Usuario</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Email</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Rol</th>
                  <th className="px-5 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] text-white font-bold text-xs shrink-0">
                          {u.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <span className="font-semibold text-slate-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Mail size={13} /> {u.email}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold px-2.5 py-1">
                        <Shield size={11} /> {u.role?.name}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button className="text-xs font-semibold text-[#00A3FF] hover:text-[#00D2FF] transition-colors mr-3">Editar</button>
                      <button className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors">Eliminar</button>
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
