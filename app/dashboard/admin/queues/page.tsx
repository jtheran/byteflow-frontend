'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Network, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5842';

export default function QueuesPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <QueuesContent />
    </ProtectedRoute>
  );
}

function QueuesContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  /** Token del localStorage para autenticar el iframe */
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('byteflow_access_token') || ''
    : '';

  /** URL del iframe: backend + token por query param */
  const iframeSrc = useMemo(
    () => `${API_URL}/admin/queues?token=${encodeURIComponent(token)}&_t=${refreshKey}`,
    [token, refreshKey]
  );

  const handleIframeLoad = useCallback(() => {
    setLoading(false);
  }, []);

  const handleSync = useCallback(() => {
    setLoading(true);
    setError(false);
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.16))] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Network size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Monitoreo de Colas (Bull Board)</h1>
            <p className="text-xs text-slate-400">
              Panel autenticado para auditar Redis en tiempo real.
            </p>
          </div>
        </div>

        <button
          onClick={handleSync}
          disabled={loading}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-lg transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Sincronizar Panel</span>
        </button>
      </div>

      {/* Contenido */}
      <div className="flex-1 w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="animate-spin text-indigo-500" size={32} />
            <p className="text-sm text-slate-500 font-medium">Cargando panel de colas...</p>
          </div>
        )}

        {error && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 p-6">
            <div className="p-3 bg-red-50 rounded-xl">
              <AlertTriangle className="text-red-500" size={28} />
            </div>
            <p className="text-red-600 font-semibold text-sm">Error al cargar el panel</p>
            <p className="text-xs text-slate-500">Verifica que el backend esté corriendo en {API_URL}</p>
            <button
              onClick={handleSync}
              className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}

        {iframeSrc && (
          <iframe
            key={refreshKey}
            src={iframeSrc}
            className={`flex-1 w-full border-none ${loading ? 'invisible' : ''}`}
            title="Bull Board Redis Queue Monitor"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            onLoad={handleIframeLoad}
            onError={() => { setLoading(false); setError(true); }}
          />
        )}
      </div>
    </div>
  );
}
