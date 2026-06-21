'use client';

import React, { useState, useEffect } from 'react';
import { apiClient } from '@/services/api.client';
import { useAuth } from '@/context/AuthContext';
import { 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  ShoppingBag, 
  TrendingDown,
  ArrowUpRight,
  CreditCard
} from 'lucide-react';

// Interfaces basadas estrictamente en tu JSON de respuesta
interface Financials {
  totalSalesRevenue: number;
  totalPurchasesCost: number;
  estimatedNetProfit: number;
  averageTicket: number;
  totalSalesCount: number;
}

interface CriticalItem {
  name: string;
  stock: number;
  minStock: number;
}

interface TopProduct {
  name: string;
  sku: string;
  quantitySold: number;
}

interface PaymentMethod {
  method: string;
  count: number;
  total: number;
}

interface DashboardData {
  financials: Financials;
  inventoryStatus: {
    totalActiveProducts: number;
    lowStockAlertCount: number;
    criticalItems: CriticalItem[];
  };
  topSellingProducts: TopProduct[];
  todayPaymentMethodsSquare: PaymentMethod[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Aquí puedes reemplazarlo con tu llamada real: const res = await axios.get('/admin/dashboard')
    // Simulando la carga del endpoint provisto:
    const fetchDashboardData = async () => {
      try {
        
        const response = await apiClient.get('/admin/dashboard')
        setMetrics(response.data.analytics);
      } catch (error) {
        console.error("Error cargando analíticas del dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role?.name === 'ADMIN') {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Formateador de moneda regional estándar
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500 font-medium animate-pulse">Cargando métricas analíticas de ByteFlow...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Saludo Inicial */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-6 text-white shadow-md">
        <h1 className="text-2xl font-bold">¡Bienvenido de nuevo, {user?.name}!</h1>
        <p className="mt-1 text-sm text-slate-300">Aquí tienes el estado general de ByteFlow POS para el rol: <strong className="text-[#00A3FF]">{user?.role?.name || 'ADMIN'}</strong></p>
      </div>

      {/* 🚀 VISTA CONDICIONAL BASADA EN ROLES */}
      {user?.role?.name === 'ADMIN' || !user ? (
        // --- PANEL DE ADMINISTRADOR DINÁMICO ---
        <div className="space-y-6">
          
          {/* Tarjetas KPI Financieras e Inventario */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            
            {/* KPI 1: Ventas Totales */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Ventas Totales</h3>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatCurrency(metrics?.financials.totalSalesRevenue || 0)}</p>
                <span className="text-xs text-slate-500 font-medium">{metrics?.financials.totalSalesCount} transacciones</span>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <DollarSign size={24} />
              </div>
            </div>

            {/* KPI 2: Ganancia Neta Estimada */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Utilidad Neta</h3>
                <p className="mt-2 text-2xl font-extrabold text-emerald-600">{formatCurrency(metrics?.financials.estimatedNetProfit || 0)}</p>
                <span className="text-xs text-slate-500 font-medium">Margen operativo optimizado</span>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <TrendingUp size={24} />
              </div>
            </div>

            {/* KPI 3: Ticket Promedio */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Ticket Promedio</h3>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatCurrency(metrics?.financials.averageTicket || 0)}</p>
                <span className="text-xs text-slate-500 font-medium">Valor medio por factura</span>
              </div>
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <ArrowUpRight size={24} />
              </div>
            </div>

            {/* KPI 4: Alertas de Inventario Crítico */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Alertas Stock</h3>
                <p className="mt-2 text-2xl font-extrabold text-amber-600">{metrics?.inventoryStatus.lowStockAlertCount} Críticos</p>
                <span className="text-xs text-slate-500 font-medium">{metrics?.inventoryStatus.totalActiveProducts} Productos activos</span>
              </div>
              <div className={`p-3 rounded-xl ${metrics?.inventoryStatus.lowStockAlertCount || 0 > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'}`}>
                <AlertTriangle size={24} />
              </div>
            </div>

          </div>

          {/* Grillas Secundarias: Tablas de Desempeño */}
          <div className="grid gap-6 md:grid-cols-2">
            
            {/* Listado de Productos Más Vendidos */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center space-x-2 mb-4">
                <ShoppingBag className="text-blue-500" size={20} />
                <h2 className="text-md font-bold text-slate-900">Productos Top Ventas</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {metrics?.topSellingProducts.map((prod, index) => (
                  <div key={index} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{prod.name}</p>
                      <span className="text-xs text-slate-400 font-mono">SKU: {prod.sku}</span>
                    </div>
                    <div className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full">
                      {prod.quantitySold} uds vendidas
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sección de Inventario Crítico y Métodos de Pago */}
            <div className="space-y-6">
              
              {/* Productos en quiebre inmediato */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-3 text-amber-700 flex items-center gap-1.5">
                  <AlertTriangle size={18} /> Rupturas de Stock Inminente
                </h3>
                <div className="space-y-2">
                  {metrics?.inventoryStatus.criticalItems.map((item, index) => (
                    <div key={index} className="p-3 bg-amber-50 rounded-xl flex justify-between items-center text-sm">
                      <span className="font-medium text-amber-900">{item.name}</span>
                      <span className="text-xs font-semibold text-amber-700 bg-white px-2 py-0.5 rounded-md border border-amber-200">
                        Quedan {item.stock} de {item.minStock} min.
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Métodos de Pago */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center space-x-2 mb-3">
                  <CreditCard className="text-slate-500" size={18} />
                  <h3 className="text-sm font-bold text-slate-900">Cuadrante Métodos de Pago (Hoy)</h3>
                </div>
                {metrics?.todayPaymentMethodsSquare.map((pay, index) => (
                  <div key={index} className="flex justify-between items-center text-sm font-medium py-1">
                    <span className="text-slate-500">{pay.method} ({pay.count} ventas)</span>
                    <span className="text-slate-900 font-bold">{formatCurrency(pay.total)}</span>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>
      ) : (
        // --- PANEL DE CAJERO / OPERADOR ---
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Nueva Venta Rápida</h2>
            <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400">
              [ Módulo de Facturación de Caja ]
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Estado de Caja</h3>
            <p className="text-sm text-slate-500">Tu turno actual está activo.</p>
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
              Caja Abierta con: $50.00
            </div>
          </div>
        </div>
      )}
    </div>
  );
}