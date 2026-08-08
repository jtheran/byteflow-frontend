/**
 * @module notification.types
 * Contratos de datos para el módulo de notificaciones.
 */

/** Tipo de notificación (define el color/icono) */
export type NotificationType = 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS' | string;

/** Una notificación individual */
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  metadata: Record<string, unknown>;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

/** Respuesta de GET /module/notification */
export interface NotificationsResponse {
  status: string;
  data: {
    user: { id: string; email: string };
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    data: NotificationItem[];
  };
}

/** Respuesta de GET /module/notification/unread-count */
export interface UnreadCountResponse {
  unreadCount: number;
}

/** Filtros para la lista de notificaciones */
export interface NotificationFilters {
  page: number;
  limit: number;
}
