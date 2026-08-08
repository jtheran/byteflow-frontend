import { apiClient } from './api.client';
import type {
  NotificationsResponse,
  UnreadCountResponse,
} from '../types/notification.types';

/**
 * Servicio centralizado para el módulo de notificaciones.
 */

/** Listar notificaciones (paginado) */
export const getNotifications = async (page = 1, limit = 20): Promise<NotificationsResponse> => {
  const response = await apiClient.get<NotificationsResponse>('/module/notification', {
    params: { page, limit },
  });
  return response.data;
};

/** Obtener cantidad de notificaciones no leídas */
export const getUnreadCount = async (): Promise<number> => {
  const response = await apiClient.get<UnreadCountResponse>('/module/notification/unread-count');
  return response.data.unreadCount;
};

/** Marcar una notificación como leída */
export const markAsRead = async (id: string): Promise<void> => {
  await apiClient.patch(`/module/notification/${id}/read`);
};

/** Marcar todas las notificaciones como leídas */
export const markAllAsRead = async (): Promise<void> => {
  await apiClient.post('/module/notification/read-all');
};

/** Eliminar una notificación */
export const deleteNotification = async (id: string): Promise<void> => {
  await apiClient.delete(`/module/notification/${id}`);
};
