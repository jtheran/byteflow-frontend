'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { formatCurrency } from '@/lib/format';
import { ShoppingCart, Loader2, TrendingUp, Calendar } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { SaleItem } from '@/types/dashboard.types';

/**
 * Página de historial de ventas.
 * Endpoints esperados: GET /admin/sales
 */
export default function SalesPage() {
  return (
    <ProtectedRoute>
      <SalesContent />
    </ProtectedRoute>
  );
}

function SalesContent() {
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/admin/sales');
      setSales(response.data.data ?? response.data);
    } catch (err: unknown) {
      console.error('Error al cargar ventas:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar las ventas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchSales(); }, 0);
    return () => clearTimeout(t);
  }, [fetchSales]);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.total || 0), 0);
  const avgTicket = sales.length > 0 ? totalRevenue / sales.length : 0;

  /** Formatea fecha ISO a formato legible */
  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('es-CO', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando ventas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={fetchSales} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl"><ShoppingCart size={22} /></div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Historial de Ventas</h1>
          <p className="text-xs text-slate-400">Registro de transacciones y rendimiento comercial.</p>
        </div>
      </div>

      {/* KPIs resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><TrendingUp size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total ingresos</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><ShoppingCart size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total transacciones</p>
            <p className="text-2xl font-bold text-slate-900">{sales.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl"><TrendingUp size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Ticket promedio</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(avgTicket)}</p>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {sales.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ShoppingCart className="mx-auto text-slate-300" size={40} />
            <p className="text-sm font-medium text-slate-500">No hay ventas registradas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Fecha</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Cliente</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Artículos</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Pago</th>
                  <th className="px-5 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Total</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                        <Calendar size={12} /> {formatDate(s.createdAt)}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{s.customerName || 'Consumidor final'}</td>
                    <td className="px-5 py-4 text-center text-sm text-slate-600">{s.itemCount}</td>
                    <td className="px-5 py-4">
                      <span className="inline-block rounded-full bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1">
                        {s.paymentMethod}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-900">{formatCurrency(s.total)}</td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-block rounded-full text-xs font-bold px-2.5 py-1 ${
                        s.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : s.status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                      }`}>
                        {s.status === 'completed' ? 'Completada' : s.status === 'pending' ? 'Pendiente' : 'Cancelada'}
                      </span>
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
