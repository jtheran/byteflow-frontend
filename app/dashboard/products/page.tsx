'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import { formatCurrency } from '@/lib/format';
import { Package, Plus, Search, Loader2, Tag, DollarSign } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { ProductItem } from '@/types/dashboard.types';

/**
 * Página de gestión de productos.
 * Endpoints esperados: GET /admin/products, POST /admin/products, PUT /admin/products/:id, DELETE /admin/products/:id
 */
export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <ProductsContent />
    </ProtectedRoute>
  );
}

function ProductsContent() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/admin/products');
      setProducts(response.data.data ?? response.data);
    } catch (err: unknown) {
      console.error('Error al cargar productos:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar los productos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchProducts(); }, 0);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={fetchProducts} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><Package size={22} /></div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Gestión de Productos</h1>
            <p className="text-xs text-slate-400">Catálogo de productos, precios y categorías.</p>
          </div>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#00A3FF] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#00A3FF]/20 transition-all hover:bg-[#00D2FF] active:scale-[0.98]">
          <Plus size={16} /> Nuevo Producto
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          placeholder="Buscar por nombre, SKU o categoría..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF]"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Package className="mx-auto text-slate-300" size={40} />
            <p className="text-sm font-medium text-slate-500">
              {searchTerm ? 'No se encontraron productos.' : 'No hay productos registrados.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Producto</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">SKU</th>
                  <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Categoría</th>
                  <th className="px-5 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Precio</th>
                  <th className="px-5 py-3 text-center font-bold text-slate-500 uppercase tracking-wider text-xs">Stock</th>
                  <th className="px-5 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                          <Package size={14} />
                        </div>
                        <span className="font-semibold text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{p.sku}</td>
                    <td className="px-5 py-4">
                      {p.category && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1">
                          <Tag size={10} /> {p.category}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 font-semibold text-slate-900">
                        <DollarSign size={13} className="text-slate-400" />
                        {formatCurrency(p.price)}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-block rounded-full text-xs font-bold px-2.5 py-1 ${
                        p.stock <= 0
                          ? 'bg-red-50 text-red-700'
                          : p.stock <= 5
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {p.stock} uds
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
