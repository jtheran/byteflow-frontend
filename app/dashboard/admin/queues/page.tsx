'use client';

import React from 'react';
import { Network, RefreshCw } from 'lucide-react';

export default function QueuesPage() {
  
  // Función para recargar el iframe manualmente si es necesario
  const reloadIframe = () => {
    const iframe = document.getElementById('bull-board-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.16))] space-y-4">
      
      {/* Encabezado del Módulo */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <Network size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Monitoreo de Colas (Bull Board)</h1>
            <p className="text-xs text-slate-400">Administra y audita las tareas en segundo plano de Redis de forma interactiva.</p>
          </div>
        </div>
        
        {/* Botón de Refrescar rápido */}
        <button 
          onClick={reloadIframe}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-lg transition-all"
        >
          <RefreshCw size={14} />
          <span>Refrescar Panel</span>
        </button>
      </div>

      {/* Contenedor del Iframe de Bull Board */}
      <div className="flex-1 w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <iframe
          id="bull-board-iframe"
          src="/admin/queues" // Apunta directamente a tu endpoint del Backend que sirve el HTML
          className="w-full h-full border-none"
          title="Bull Board Redis Queue Monitor"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>

    </div>
  );
}