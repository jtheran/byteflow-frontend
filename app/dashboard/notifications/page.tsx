'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  BellOff,
  CheckCheck,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Eye,
  Flame,
  Zap,
} from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '@/services/notification.service';
import type { NotificationItem, NotificationType } from '@/types/notification.types';

export default function NotificationsPage() {
  return (
    <ProtectedRoute>
      <NotificationsContent />
    </ProtectedRoute>
  );
}

/** Configuración visual VIBRANTE por tipo de notificación */
const TYPE_CONFIG: Record<string, {
  bg: string;
  border: string;
  iconBg: string;
  icon: React.ElementType;
  iconColor: string;
  badge: string;
  label: string;
}> = {
  WARNING: {
    bg: 'bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100',
    border: 'border-l-amber-500',
    iconBg: 'bg-amber-500',
    icon: AlertTriangle,
    iconColor: 'text-white',
    badge: 'bg-amber-500 text-white',
    label: 'Advertencia',
  },
  ERROR: {
    bg: 'bg-gradient-to-r from-red-50 via-rose-50 to-red-100',
    border: 'border-l-red-500',
    iconBg: 'bg-red-500',
    icon: XCircle,
    iconColor: 'text-white',
    badge: 'bg-red-500 text-white',
    label: 'Error',
  },
  SUCCESS: {
    bg: 'bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-100',
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-500',
    icon: CheckCircle,
    iconColor: 'text-white',
    badge: 'bg-emerald-500 text-white',
    label: 'Éxito',
  },
  INFO: {
    bg: 'bg-gradient-to-r from-blue-50 via-cyan-50 to-blue-100',
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-500',
    icon: Info,
    iconColor: 'text-white',
    badge: 'bg-blue-500 text-white',
    label: 'Info',
  },
};

const DEFAULT_TYPE_CONFIG = {
  bg: 'bg-gradient-to-r from-slate-50 via-gray-50 to-slate-100',
  border: 'border-l-slate-400',
  iconBg: 'bg-slate-500',
  icon: Bell,
  iconColor: 'text-white',
  badge: 'bg-slate-500 text-white',
  label: 'General',
};

const getTypeConfig = (type: NotificationType) =>
  TYPE_CONFIG[type?.toUpperCase()] ?? DEFAULT_TYPE_CONFIG;

function NotificationsContent() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const limit = 15;

  const fetchNotifications = useCallback(async (p: number) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getNotifications(p, limit);
      const d = res.data;
      setNotifications(d.data);
      setTotal(d.total);
      setTotalPages(d.totalPages);
    } catch (err: unknown) {
      console.error('Error al cargar notificaciones:', err);
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || 'No se pudieron cargar las notificaciones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void fetchNotifications(page); }, 0);
    return () => clearTimeout(t);
  }, [page, fetchNotifications]);

  /** Marcar una como leída */
  const handleMarkRead = useCallback(async (id: string) => {
    try {
      setActionLoading(id);
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
      );
    } catch (err) {
      console.error('Error al marcar como leída:', err);
    } finally {
      setActionLoading(null);
    }
  }, []);

  /** Marcar todas como leídas */
  const handleMarkAllRead = useCallback(async () => {
    try {
      setActionLoading('all');
      await markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      );
    } catch (err) {
      console.error('Error al marcar todas como leídas:', err);
    } finally {
      setActionLoading(null);
    }
  }, []);

  /** Eliminar una notificación */
  const handleDelete = useCallback(async (id: string) => {
    try {
      setActionLoading(id);
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setTotal((prev) => prev - 1);
    } catch (err) {
      console.error('Error al eliminar notificación:', err);
    } finally {
      setActionLoading(null);
    }
  }, []);

  /** Formatea fecha ISO */
  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('es-CO', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <Loader2 className="animate-spin text-[#00A3FF]" size={32} />
        <p className="text-sm text-slate-500 font-medium">Cargando notificaciones...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
        <p className="text-red-600 font-semibold">{error}</p>
        <button onClick={() => fetchNotifications(page)} className="rounded-xl bg-[#00A3FF] px-4 py-2 text-sm font-bold text-white hover:bg-[#00D2FF] transition-colors">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ═══ Header con gradiente vibrante ═══ */}
      <div className="rounded-2xl bg-gradient-to-r from-[#00A3FF] via-[#00D2FF] to-[#00A3FF] p-6 shadow-lg shadow-[#00A3FF]/20">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Bell size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Notificaciones</h1>
              <p className="text-sm text-white/80 font-medium">
                {total} total ·{' '}
                <span className="font-bold text-white">
                  {unreadCount} sin leer
                </span>
              </p>
            </div>
          </div>

          {/* Botón Marcar Todas — SIEMPRE visible */}
          <button
            onClick={handleMarkAllRead}
            disabled={actionLoading === 'all' || unreadCount === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#00A3FF] shadow-lg shadow-black/10 transition-all hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {actionLoading === 'all' ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCheck size={16} />
            )}
            {unreadCount === 0 ? 'Todo leído' : `Marcar todas (${unreadCount}) como leídas`}
          </button>
        </div>
      </div>

      {/* ═══ Lista de notificaciones ═══ */}
      {notifications.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
            <BellOff className="text-slate-300" size={40} />
          </div>
          <div>
            <p className="text-lg font-bold text-slate-600">Sin notificaciones</p>
            <p className="text-sm text-slate-400 mt-1">No hay nada por aquí todavía.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => {
            const cfg = getTypeConfig(n.type);
            const Icon = cfg.icon;
            const isActioning = actionLoading === n.id;

            return (
              <div
                key={n.id}
                className={`relative overflow-hidden rounded-2xl border-l-[5px] ${cfg.border} ${
                  n.isRead
                    ? 'bg-white border border-slate-200/60'
                    : `${cfg.bg} border border-slate-200/30 shadow-md`
                } transition-all duration-300 hover:shadow-lg group`}
              >
                {/* Barra lateral de color vibrante para no leídas */}
                {!n.isRead && (
                  <div className="absolute top-0 right-0 w-32 h-32 opacity-[0.07] pointer-events-none">
                    <Flame size={128} className="text-current" />
                  </div>
                )}

                <div className="relative flex items-start gap-4 p-5">
                  {/* ═══ Icono con fondo vibrante ═══ */}
                  <div className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg} shadow-lg ${n.isRead ? 'opacity-50' : ''} transition-opacity`}>
                    <Icon size={20} className={cfg.iconColor} />
                  </div>

                  {/* ═══ Contenido ═══ */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <h3 className={`text-[15px] font-bold ${n.isRead ? 'text-slate-500' : 'text-slate-900'}`}>
                        {n.title}
                      </h3>
                      {!n.isRead && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0 shadow-lg shadow-[#FF7A00]/50" />
                      )}
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${cfg.badge}`}>
                        {cfg.label}
                      </span>
                    </div>

                    <p className={`text-sm leading-relaxed ${n.isRead ? 'text-slate-400' : 'text-slate-700'}`}>
                      {n.message}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                      <time dateTime={n.createdAt} className="flex items-center gap-1">
                        <Zap size={10} />
                        {formatDate(n.createdAt)}
                      </time>
                      {n.readAt && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-emerald-500 font-medium">Leída {formatDate(n.readAt)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* ═══ Acciones ═══ */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    {/* Botón Marcar como leída — GRANDE y visible */}
                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkRead(n.id)}
                        disabled={isActioning}
                        title="Marcar como leída"
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/30 transition-all hover:bg-emerald-600 hover:shadow-emerald-500/50 hover:scale-[1.03] active:scale-[0.97] disabled:opacity-50"
                      >
                        {isActioning ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Eye size={12} />
                        )}
                        Leer
                      </button>
                    )}

                    {/* Badge de "Leída" cuando ya fue leída */}
                    {n.isRead && (
                      <span className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-[10px] font-bold text-slate-400 uppercase">
                        <CheckCircle size={10} />
                        Leída
                      </span>
                    )}

                    {/* Botón Eliminar */}
                    <button
                      onClick={() => handleDelete(n.id)}
                      disabled={isActioning}
                      title="Eliminar notificación"
                      className="flex items-center gap-1 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-500 transition-all hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/30 active:scale-[0.97] disabled:opacity-50"
                    >
                      {isActioning ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Trash2 size={12} />
                      )}
                      Borrar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══ Paginación ═══ */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-xs text-slate-400">
            Página <span className="font-bold text-slate-700">{page}</span> de{' '}
            <span className="font-bold text-slate-700">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} /> Anterior
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Siguiente <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
