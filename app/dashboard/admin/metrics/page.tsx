'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/services/api.client';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Monitor,
  Clock,
  Loader2,
  RefreshCw,
  Activity,
  Thermometer,
  ArrowDownToLine,
  ArrowUpFromLine,
  Globe,
} from 'lucide-react';
import type { SystemReport } from '@/types/system.types';

export default function MetricsPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <MetricsContent />
    </ProtectedRoute>
  );
}

function MetricsContent() {
  const [report, setReport] = useState<SystemReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/module/system/metrics');
      setReport(response.data.data.report);
    } catch (err: unknown) {
      console.error('Error al cargar métricas del sistema:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar las métricas del sistema.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchMetrics(); }, 0);
    return () => clearTimeout(t);
  }, [fetchMetrics]);

  const mbToGb = (mb: number) => (mb / 1024).toFixed(1);

  const formatUptime = (secs: number) => {
    const d = Math.floor(secs / 86400);
    const h = Math.floor((secs % 86400) / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const parts: string[] = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    parts.push(`${m}m`);
    return parts.join(' ');
  };

  const usageColor = (pct: number) =>
    pct >= 90 ? 'text-red-600' : pct >= 70 ? 'text-amber-500' : 'text-emerald-600';
  const usageBarColor = (pct: number) =>
    pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500';
  const usageBarBg = (pct: number) =>
    pct >= 90 ? 'bg-red-100' : pct >= 70 ? 'bg-amber-100' : 'bg-emerald-100';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Consultando métricas del sistema...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={fetchMetrics} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { os, cpu, memory, disk, network } = report;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-xl shadow-lg shadow-cyan-500/20">
            <Activity size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Métricas del Sistema</h1>
            <p className="text-xs text-slate-400">Estado del hardware de la plataforma en tiempo real.</p>
          </div>
        </div>
        <button
          onClick={fetchMetrics}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* ── Fila 1: SO + Uptime ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Sistema Operativo — AZUL */}
        <div className="rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3 flex items-center gap-2">
            <Monitor size={18} className="text-white" />
            <h3 className="text-sm font-bold text-white">Sistema Operativo</h3>
          </div>
          <div className="p-5 space-y-2.5 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Hostname</span><span className="font-semibold text-slate-700">{os.hostname}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Plataforma</span><span className="font-semibold text-slate-700">{os.platform}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Distribución</span><span className="font-semibold text-slate-700">{os.distro}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Kernel</span><span className="font-mono text-xs text-slate-500">{os.release}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Arquitectura</span><span className="font-semibold text-slate-700">{os.arch}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Zona horaria</span><span className="font-semibold text-slate-700">{os.timezone}</span></div>
          </div>
        </div>

        {/* Tiempo Activo — TEAL */}
        <div className="rounded-2xl border border-teal-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-3 flex items-center gap-2">
            <Clock size={18} className="text-white" />
            <h3 className="text-sm font-bold text-white">Tiempo Activo</h3>
          </div>
          <div className="p-5 flex flex-col items-center justify-center py-8">
            <span className="text-5xl font-extrabold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              {formatUptime(os.uptimeSeconds)}
            </span>
            <span className="text-xs text-slate-400 mt-2">desde el último reinicio</span>
          </div>
        </div>
      </div>

      {/* ── Fila 2: CPU + RAM ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* CPU — VIOLETA */}
        <div className="rounded-2xl border border-violet-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-3 flex items-center gap-2">
            <Cpu size={18} className="text-white" />
            <h3 className="text-sm font-bold text-white">Procesador</h3>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-sm font-bold text-violet-700">{cpu.manufacturer} {cpu.brand}</p>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Núcleos (lógicos / físicos)</span>
              <span className="font-semibold text-slate-700">{cpu.cores} / {cpu.physicalCores}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Velocidad</span>
              <span className="font-semibold text-slate-700">{cpu.speedGhz} GHz</span>
            </div>
            {cpu.temperatureAvgC !== null && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 flex items-center gap-1"><Thermometer size={12} /> Temperatura</span>
                <span className="font-semibold text-slate-700">{cpu.temperatureAvgC}°C</span>
              </div>
            )}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Uso total</span>
                <span className={`font-bold ${usageColor(cpu.usagePercent)}`}>{cpu.usagePercent}%</span>
              </div>
              <div className={`h-2.5 rounded-full ${usageBarBg(cpu.usagePercent)}`}>
                <div className={`h-full rounded-full transition-all duration-500 ${usageBarColor(cpu.usagePercent)}`} style={{ width: `${cpu.usagePercent}%` }} />
              </div>
            </div>
            {cpu.perCorePercent.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-400 mb-2">Uso por núcleo</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  {cpu.perCorePercent.map((pct, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400 w-6">#{i + 1}</span>
                      <div className={`flex-1 h-1.5 rounded-full ${usageBarBg(pct)}`}>
                        <div className={`h-full rounded-full ${usageBarColor(pct)}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className={`font-semibold w-10 text-right ${usageColor(pct)}`}>{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RAM — ROSA */}
        <div className="rounded-2xl border border-pink-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 flex items-center gap-2">
            <MemoryStick size={18} className="text-white" />
            <h3 className="text-sm font-bold text-white">Memoria RAM</h3>
          </div>
          <div className="p-5 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Total</span>
              <span className="font-semibold text-slate-700">{mbToGb(memory.totalMb)} GB</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Usada</span>
              <span className="font-semibold text-slate-700">{mbToGb(memory.usedMb)} GB</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Libre</span>
              <span className="font-semibold text-slate-700">{mbToGb(memory.freeMb)} GB</span>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Uso</span>
                <span className={`font-bold ${usageColor(memory.usagePercent)}`}>{memory.usagePercent}%</span>
              </div>
              <div className={`h-2.5 rounded-full ${usageBarBg(memory.usagePercent)}`}>
                <div className={`h-full rounded-full transition-all duration-500 ${usageBarColor(memory.usagePercent)}`} style={{ width: `${memory.usagePercent}%` }} />
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-400 mb-2">Swap</p>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{mbToGb(memory.swapUsedMb)} / {mbToGb(memory.swapTotalMb)} GB</span>
                <span className={`font-semibold ${usageColor(memory.swapUsagePercent)}`}>{memory.swapUsagePercent}%</span>
              </div>
              <div className={`h-1.5 rounded-full mt-1 ${usageBarBg(memory.swapUsagePercent)}`}>
                <div className={`h-full rounded-full ${usageBarColor(memory.swapUsagePercent)}`} style={{ width: `${memory.swapUsagePercent}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Fila 3: Discos — ÁMBAR ── */}
      <div className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3 flex items-center gap-2">
          <HardDrive size={18} className="text-white" />
          <h3 className="text-sm font-bold text-white">Almacenamiento</h3>
        </div>
        <div className="p-5">
          {disk.length === 0 ? (
            <p className="text-sm text-slate-400">No se detectaron discos.</p>
          ) : (
            <div className="space-y-4">
              {disk.map((d, i) => (
                <div key={`${d.mount}-${i}`} className="rounded-xl bg-amber-50/50 border border-amber-100 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-mono text-sm font-bold text-slate-700">{d.mount}</span>
                      <span className="ml-2 text-xs text-slate-400">{d.type} · {d.filesystem}</span>
                    </div>
                    <span className={`text-sm font-bold ${usageColor(d.usagePercent)}`}>{d.usagePercent}%</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>{mbToGb(d.usedMb)} GB usados</span>
                    <span>{mbToGb(d.availableMb)} GB libres de {mbToGb(d.sizeMb)} GB</span>
                  </div>
                  <div className={`h-2 rounded-full ${usageBarBg(d.usagePercent)}`}>
                    <div className={`h-full rounded-full transition-all duration-500 ${usageBarColor(d.usagePercent)}`} style={{ width: `${d.usagePercent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Fila 4: Red — CIAN ── */}
      <div className="rounded-2xl border border-cyan-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 flex items-center gap-2">
          <Wifi size={18} className="text-white" />
          <h3 className="text-sm font-bold text-white">Red</h3>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex items-center gap-2">
              <div className={`h-2.5 w-2.5 rounded-full ${network.isOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <span className="text-sm font-semibold text-slate-700">{network.isOnline ? 'En línea' : 'Sin conexión'}</span>
            </div>
            {network.latencyMs !== null && (
              <span className="text-sm text-slate-400">Latencia: <span className="font-semibold text-slate-600">{network.latencyMs} ms</span></span>
            )}
            <span className="text-sm text-slate-400">Gateway: <span className="font-semibold text-slate-600">{network.hasGateway ? 'Sí' : 'No'}</span></span>
          </div>

          {network.interfaces.length === 0 ? (
            <p className="text-sm text-slate-400">No se detectaron interfaces de red.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cyan-100">
                    <th className="px-4 py-2 text-left text-xs font-bold text-cyan-600 uppercase">Interfaz</th>
                    <th className="px-4 py-2 text-left text-xs font-bold text-cyan-600 uppercase">Estado</th>
                    <th className="px-4 py-2 text-right text-xs font-bold text-cyan-600 uppercase"><ArrowDownToLine size={12} className="inline" /> Descarga</th>
                    <th className="px-4 py-2 text-right text-xs font-bold text-cyan-600 uppercase"><ArrowUpFromLine size={12} className="inline" /> Subida</th>
                    <th className="px-4 py-2 text-right text-xs font-bold text-cyan-600 uppercase">Total Rx</th>
                    <th className="px-4 py-2 text-right text-xs font-bold text-cyan-600 uppercase">Total Tx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-50">
                  {network.interfaces.map((iface, i) => (
                    <tr key={`${iface.name}-${i}`} className="hover:bg-cyan-50/30">
                      <td className="px-4 py-3 font-semibold text-slate-700">{iface.name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${iface.operstate === 'up' ? 'text-emerald-600' : 'text-slate-400'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${iface.operstate === 'up' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          {iface.operstate === 'up' ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">{iface.rxMBps} MB/s</td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">{iface.txMBps} MB/s</td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500">{mbToGb(iface.rxTotalMb)} GB</td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500">{mbToGb(iface.txTotalMb)} GB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {report.createdAt && (
        <p className="text-xs text-slate-300 text-right flex items-center justify-end gap-1">
          <Globe size={10} />
          Última medición: {new Date(report.createdAt).toLocaleString('es-CO')}
        </p>
      )}
    </div>
  );
}
