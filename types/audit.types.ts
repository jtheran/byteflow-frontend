/**
 * Contratos de datos para el módulo de auditoría.
 * Basados en la respuesta real de GET /audit.
 */

/** Acciones conocidas de auditoría (se usa para mapear colores) */
export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'READ'
  | 'EXPORT'
  | 'ERROR'
  | 'ACCESS'
  | string;

/** Un registro individual de auditoría */
export interface AuditLogEntry {
  id: string;
  userId: string;
  userEmail: string;
  action: AuditAction;
  module: string;
  description: string;
  statusCode: number;
  createdAt: string;
}

/** Respuesta paginada de GET /audit */
export interface AuditLogsResponse {
  status: string;
  data: {
    logs: AuditLogEntry[];
    /** Total de registros (para paginación) */
    total?: number;
    /** Página actual */
    page?: number;
    /** Registros por página */
    limit?: number;
  };
}

/** Filtros aplicables a la búsqueda de logs */
export interface AuditFilters {
  page: number;
  limit: number;
  module?: string;
  action?: string;
}
