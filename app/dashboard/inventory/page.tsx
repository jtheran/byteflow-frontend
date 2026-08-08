'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { Warehouse, Loader2, AlertTriangle, Package } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { InventoryItem } from '@/types/dashboard.types';

/**
 * Página de inventario / stock.
 * Endpoints esperados: GET /admin/inventory
 */
export default function InventoryPage() {
  return (
    <ProtectedRoute>
      <InventoryContent />
    </ProtectedRoute>
  );
}

function InventoryContent() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/admin/inventory');
      setItems(response.data.data ?? response.data);
    } catch (err: unknown) {
      console.error('Error al cargar inventario:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudo cargar el inventario.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchInventory(); }, 0);
    return () => clearTimeout(t);
  }, [fetchInventory]);

  /** Clases de color por estado de stock */
  const statusStyle = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'low':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'out':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'critical': return 'Crítico';
      case 'low': return 'Bajo';
      case 'out': return 'Sin stock';
      default: return 'Normal';
    }
  };

  // KPIs resumen
  const totalProducts = items.length;
  const lowStockCount = items.filter((i) => i.status === 'low' || i.status === 'critical').length;
  const outOfStockCount = items.filter((i) => i.status === 'out').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando inventario...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={fetchInventory} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><Warehouse size={22} /></div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inventario</h1>
          <p className="text-xs text-slate-400">Estado del stock y alertas de reabastecimiento.</p>
        </div>
      </div>

      {/* KPIs resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Package size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total productos</p>
            <p className="text-2xl font-bold text-slate-900">{totalProducts}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><AlertTriangle size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Stock bajo / crítico</p>
            <p className="text-2xl font-bold text-slate-900">{lowStockCount}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-red-50 text-red-600 rounded-xl"><AlertTriangle size={20} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Sin stock</p>
            <p className="text-2xl font-bold text-slate-900">{outOfStockCount}</p>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {items.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Warehouse className="mx-auto text-slate-300" size={40} />
            <p className="text-sm font-medium text-slate-500">No hay productos en inventario.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Producto</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">SKU</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Stock Actual</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Mínimo</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                          item.status === 'critical' || item.status === 'out'
                            ? 'bg-red-50 text-red-600'
                            : item.status === 'low'
                              ? 'bg-amber-50 text-amber-600'
                              : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          <Package size={14} />
                        </div>
                        <span className="font-semibold text-slate-900">{item.productName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{item.sku}</td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-lg font-bold text-slate-900">{item.currentStock}</span>
                    </td>
                    <td className="px-5 py-4 text-center text-sm text-slate-500">{item.minStock}</td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-block rounded-full text-xs font-bold px-2.5 py-1 border ${statusStyle(item.status)}`}>
                        {statusLabel(item.status)}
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
