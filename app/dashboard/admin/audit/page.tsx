'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { ClipboardList, Loader2, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AuditLogCard from '@/components/audit/AuditLogCard';
import type { AuditLogEntry, AuditFilters } from '@/types/audit.types';

/** Acciones conocidas para el filtro */
const ACTION_OPTIONS = [
  { value: '', label: 'Todas' },
  { value: 'LOGIN', label: 'Inicio de sesión' },
  { value: 'LOGOUT', label: 'Cierre de sesión' },
  { value: 'CREATE', label: 'Creación' },
  { value: 'UPDATE', label: 'Actualización' },
  { value: 'DELETE', label: 'Eliminación' },
  { value: 'READ', label: 'Lectura' },
  { value: 'EXPORT', label: 'Exportación' },
  { value: 'ERROR', label: 'Error' },
  { value: 'ACCESS', label: 'Acceso' },
];

/** Módulos conocidos para el filtro */
const MODULE_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'AUTH', label: 'Autenticación' },
  { value: 'SECURITY', label: 'Seguridad' },
  { value: 'USERS', label: 'Usuarios' },
  { value: 'PRODUCTS', label: 'Productos' },
  { value: 'INVENTORY', label: 'Inventario' },
  { value: 'SALES', label: 'Ventas' },
  { value: 'SYSTEM', label: 'Sistema' },
];

export default function AuditPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <AuditContent />
    </ProtectedRoute>
  );
}

function AuditContent() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState<AuditFilters>({
    page: 1,
    limit: 20,
    module: '',
    action: '',
  });

  /** Fetch de logs con filtros actuales */
  const fetchLogs = useCallback(async (f: AuditFilters) => {
    try {
      setLoading(true);
      setError(null);

      const params: Record<string, string | number> = {
        page: f.page,
        limit: f.limit,
      };
      if (f.module) params.module = f.module;
      if (f.action) params.action = f.action;

      const response = await apiClient.get('/audit', { params });
      const body = response.data;

      const logsData = body.data?.logs ?? body.data ?? [];
      setLogs(logsData);

      // Debug: mostrar acciones únicas que devuelve el backend
      if (logsData.length > 0) {
        const uniqueActions = [...new Set(logsData.map((l: { action: string }) => l.action))];
        console.log('[Audit] Acciones detectadas:', uniqueActions);
      }

      // Calcular total de páginas si el backend devuelve total
      const total = body.data?.total;
      if (total && f.limit) {
        setTotalPages(Math.ceil(total / f.limit));
      } else {
        // Si no hay total, asumimos que hay más si devolvió `limit` registros
        setTotalPages(body.data?.logs?.length === f.limit ? f.page + 1 : f.page);
      }
    } catch (err: unknown) {
      console.error('Error al cargar logs de auditoría:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar los logs de auditoría.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchLogs(filters); }, 0);
    return () => clearTimeout(t);
  }, [filters, fetchLogs]);

  /** Actualiza un filtro y resetea a página 1 */
  const updateFilter = (key: keyof AuditFilters, value: string | number) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  /** Navegación de páginas */
  const goToPage = (page: number) => {
    if (page < 1) return;
    setFilters((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
          <ClipboardList size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Logs de Auditoría</h1>
          <p className="text-xs text-slate-400">
            Registro de eventos de seguridad y actividad del sistema.
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filtros</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Filtro: Action */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Acción</label>
            <select
              value={filters.action}
              onChange={(e) => updateFilter('action', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-sm text-slate-900 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Filtro: Module */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Módulo</label>
            <select
              value={filters.module}
              onChange={(e) => updateFilter('module', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-sm text-slate-900 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
            >
              {MODULE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Filtro: Limit */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Registros por página</label>
            <select
              value={filters.limit}
              onChange={(e) => updateFilter('limit', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-sm text-slate-900 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Estado de carga */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
          <p className="text-sm text-slate-500 font-medium">Cargando logs de auditoría...</p>
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
          <p className="text-red-600 font-semibold">{error}</p>
          <button
            onClick={() => fetchLogs(filters)}
            className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Lista de logs */}
      {!loading && !error && (
        <>
          {logs.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <ClipboardList className="mx-auto text-slate-300" size={40} />
              <p className="text-sm font-medium text-slate-500">No hay logs de auditoría para los filtros seleccionados.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <AuditLogCard key={log.id} log={log} />
              ))}
            </div>
          )}

          {/* Paginación */}
          {logs.length > 0 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-slate-400">
                Página <span className="font-bold text-slate-700">{filters.page}</span>
                {totalPages > 1 && (
                  <> de <span className="font-bold text-slate-700">{totalPages}</span></>
                )}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(filters.page - 1)}
                  disabled={filters.page <= 1}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} /> Anterior
                </button>
                <button
                  onClick={() => goToPage(filters.page + 1)}
                  disabled={filters.page >= totalPages}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Siguiente <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
