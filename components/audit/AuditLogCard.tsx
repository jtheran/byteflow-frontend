'use client';

import React from 'react';
import {
  LogIn,
  LogOut,
  PlusCircle,
  Pencil,
  Trash2,
  Eye,
  Download,
  AlertTriangle,
  Key,
  FileText,
  Shield,
  UserCog,
  ShoppingCart,
  Package,
  Settings,
  Database,
  Upload,
} from 'lucide-react';
import type { AuditAction } from '@/types/audit.types';

/**
 * Mapa de configuración visual por tipo de acción de auditoría.
 * Soporta uppercase y lowercase (se normaliza con .toUpperCase() al buscar).
 */
const ACTION_STYLES: Record<string, { bg: string; border: string; badge: string; icon: React.ElementType; label: string }> = {
  // ── Autenticación ──
  LOGIN:          { bg: 'bg-emerald-50',  border: 'border-l-emerald-500', badge: 'bg-emerald-100 text-emerald-700', icon: LogIn,          label: 'Inicio de sesión' },
  LOGOUT:         { bg: 'bg-slate-50',    border: 'border-l-slate-400',   badge: 'bg-slate-100 text-slate-600',     icon: LogOut,         label: 'Cierre de sesión' },
  REFRESH_TOKEN:  { bg: 'bg-emerald-50',  border: 'border-l-emerald-400', badge: 'bg-emerald-100 text-emerald-600', icon: Key,            label: 'Renovación de token' },
  // ── CRUD ──
  CREATE:         { bg: 'bg-blue-50',     border: 'border-l-blue-500',    badge: 'bg-blue-100 text-blue-700',       icon: PlusCircle,     label: 'Creación' },
  UPDATE:         { bg: 'bg-amber-50',    border: 'border-l-amber-500',   badge: 'bg-amber-100 text-amber-700',     icon: Pencil,         label: 'Actualización' },
  DELETE:         { bg: 'bg-red-50',      border: 'border-l-red-500',     badge: 'bg-red-100 text-red-700',         icon: Trash2,         label: 'Eliminación' },
  READ:           { bg: 'bg-cyan-50',     border: 'border-l-cyan-500',    badge: 'bg-cyan-100 text-cyan-700',       icon: Eye,            label: 'Lectura' },
  // ── Datos ──
  EXPORT:         { bg: 'bg-purple-50',   border: 'border-l-purple-500',  badge: 'bg-purple-100 text-purple-700',   icon: Download,       label: 'Exportación' },
  IMPORT:         { bg: 'bg-purple-50',   border: 'border-l-purple-400',  badge: 'bg-purple-100 text-purple-600',   icon: Upload,         label: 'Importación' },
  // ── Seguridad ──
  ERROR:          { bg: 'bg-red-50',      border: 'border-l-red-600',     badge: 'bg-red-100 text-red-800',         icon: AlertTriangle,  label: 'Error' },
  ACCESS:         { bg: 'bg-indigo-50',   border: 'border-l-indigo-500',  badge: 'bg-indigo-100 text-indigo-700',   icon: Key,            label: 'Acceso' },
  UNAUTHORIZED:   { bg: 'bg-red-50',      border: 'border-l-red-500',     badge: 'bg-red-100 text-red-700',         icon: Shield,         label: 'No autorizado' },
  // ── Módulos especiales ──
  ROLE:           { bg: 'bg-violet-50',   border: 'border-l-violet-500',  badge: 'bg-violet-100 text-violet-700',   icon: UserCog,        label: 'Gestión de roles' },
  CONFIG:         { bg: 'bg-slate-50',    border: 'border-l-slate-500',   badge: 'bg-slate-100 text-slate-700',     icon: Settings,       label: 'Configuración' },
  SYSTEM:         { bg: 'bg-cyan-50',     border: 'border-l-cyan-600',    badge: 'bg-cyan-100 text-cyan-800',       icon: Database,       label: 'Sistema' },
};

/** Estilo por defecto para acciones no catalogadas */
const DEFAULT_STYLE = { bg: 'bg-slate-50', border: 'border-l-slate-300', badge: 'bg-slate-100 text-slate-600', icon: FileText, label: 'Otro' };

/**
 * Paleta cíclica para acciones desconocidas.
 * Genera colores distintos basados en el hash del texto de la acción.
 */
const CYCLIC_COLORS = [
  { bg: 'bg-sky-50',      border: 'border-l-sky-500',      badge: 'bg-sky-100 text-sky-700' },
  { bg: 'bg-teal-50',     border: 'border-l-teal-500',     badge: 'bg-teal-100 text-teal-700' },
  { bg: 'bg-orange-50',   border: 'border-l-orange-500',   badge: 'bg-orange-100 text-orange-700' },
  { bg: 'bg-fuchsia-50',  border: 'border-l-fuchsia-500',  badge: 'bg-fuchsia-100 text-fuchsia-700' },
  { bg: 'bg-lime-50',     border: 'border-l-lime-600',     badge: 'bg-lime-100 text-lime-700' },
  { bg: 'bg-rose-50',     border: 'border-l-rose-500',     badge: 'bg-rose-100 text-rose-700' },
  { bg: 'bg-yellow-50',   border: 'border-l-yellow-500',   badge: 'bg-yellow-100 text-yellow-700' },
];

/** Hash simple de string a número */
const simpleHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

/** Mapeo de keywords en la acción a iconos representativos */
const KEYWORD_ICONS: Array<{ keyword: string; icon: React.ElementType }> = [
  { keyword: 'LOGIN',    icon: LogIn },
  { keyword: 'LOGOUT',   icon: LogOut },
  { keyword: 'CREATE',   icon: PlusCircle },
  { keyword: 'UPDATE',   icon: Pencil },
  { keyword: 'DELETE',   icon: Trash2 },
  { keyword: 'READ',     icon: Eye },
  { keyword: 'EXPORT',   icon: Download },
  { keyword: 'IMPORT',   icon: Upload },
  { keyword: 'ERROR',    icon: AlertTriangle },
  { keyword: 'ACCESS',   icon: Key },
  { keyword: 'ROLE',     icon: UserCog },
  { keyword: 'PRODUCT',  icon: Package },
  { keyword: 'ORDER',    icon: ShoppingCart },
  { keyword: 'AUTH',     icon: Shield },
  { keyword: 'CONFIG',   icon: Settings },
  { keyword: 'SYSTEM',   icon: Database },
];

/** Busca un icono basado en keywords de la acción */
const getIconForAction = (action: string): React.ElementType => {
  const upper = action.toUpperCase();
  for (const { keyword, icon } of KEYWORD_ICONS) {
    if (upper.includes(keyword)) return icon;
  }
  return FileText;
};

/** Devuelve la configuración visual para una acción dada */
const getActionStyle = (action: AuditAction) => {
  const upper = action?.toUpperCase?.() ?? '';

  // 1. Match exacto en el mapa
  if (ACTION_STYLES[upper]) {
    return { ...ACTION_STYLES[upper], icon: ACTION_STYLES[upper].icon };
  }

  // 2. Match por keyword parcial (ej: "USER_LOGIN" contains "LOGIN")
  for (const [key, style] of Object.entries(ACTION_STYLES)) {
    if (upper.includes(key)) {
      return { ...style, icon: getIconForAction(upper) };
    }
  }

  // 3. Color dinámico para acciones completamente desconocidas
  const colorIndex = simpleHash(upper) % CYCLIC_COLORS.length;
  return {
    ...DEFAULT_STYLE,
    ...CYCLIC_COLORS[colorIndex],
    icon: getIconForAction(upper),
    label: action || 'Sin acción',
  };
};

interface AuditLogCardProps {
  /** Registro de auditoría a renderizar */
  log: {
    id: string;
    userEmail: string;
    action: AuditAction;
    module: string;
    description: string;
    statusCode: number;
    createdAt: string;
  };
}

/**
 * Tarjeta reutilizable para mostrar un registro de auditoría.
 *
 * - Borde izquierdo coloreado según la `action`.
 * - Badge con el nombre de la acción.
 * - Icono representativo de la acción.
 * - Fecha, email, módulo y descripción.
 *
 * @example
 * ```tsx
 * <AuditLogCard log={auditEntry} />
 * ```
 */
export default function AuditLogCard({ log }: AuditLogCardProps) {
  const style = getActionStyle(log.action);
  const Icon = style.icon;

  /** Formatea ISO a fecha legible en es-CO */
  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      className={`rounded-xl border-l-4 ${style.border} ${style.bg} border border-slate-200 p-4 shadow-sm transition-all hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${style.badge}`}>
            <Icon size={16} />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.badge}`}>
                {style.label}
              </span>
              <span className="text-[10px] text-slate-300 font-mono">ACTION: {log.action}</span>
              <span className="text-xs text-slate-400 font-mono">#{log.module}</span>
              {log.statusCode > 0 && (
                <span className={`text-xs font-semibold ${
                  log.statusCode >= 200 && log.statusCode < 300
                    ? 'text-emerald-600'
                    : log.statusCode >= 400
                      ? 'text-red-600'
                      : 'text-amber-600'
                }`}>
                  {log.statusCode}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 leading-snug">{log.description}</p>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="truncate">{log.userEmail}</span>
              <span>·</span>
              <time dateTime={log.createdAt}>{formatDate(log.createdAt)}</time>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
