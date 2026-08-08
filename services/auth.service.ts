import { apiClient } from './api.client';
import type { LoginResponse, UserResponse } from '../types/auth.types';
import axios from 'axios';

/**
 * Envía credenciales al backend.
 * El backend devuelve user + tokens en el body Y setea access_token como httpOnly cookie.
 * El frontend guarda ambos tokens en localStorage para:
 * - access_token: inyectarlo como Authorization header en cada petición
 * - refresh_token: enviarlo en el body al refrescar cuando expire el access_token
 */
export const loginSubmit = async (email: string, password: string): Promise<LoginResponse> => {
  try {
    const response = await apiClient.post<LoginResponse>('/auth/login', {
      email,
      password,
    });

    // Guardamos tokens en localStorage para el flujo de refresh
    const { accessToken, refreshToken } = response.data.data;
    localStorage.setItem('byteflow_access_token', accessToken);
    localStorage.setItem('byteflow_refresh_token', refreshToken);

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data as { message?: string };
      throw new Error(errorData?.message || 'Error en las credenciales proporcionadas.');
    }
    throw new Error('No se pudo conectar con el servidor del POS.');
  }
};

/**
 * Obtiene el perfil del usuario autenticado.
 * Endpoint: GET /module/user/profile
 * El backend valida la cookie access_token Y/O el header Authorization.
 */
export const getProfile = async (): Promise<UserResponse> => {
  const response = await apiClient.get<UserResponse>('/module/user/profile');
  return response.data;
};

/**
 * Notifica al backend para cerrar sesión via GET /auth/logout.
 * El backend invalida los tokens en servidor y limpia las cookies.
 * El frontend limpia todos los datos de sesión del dispositivo.
 */
export const logoutSubmit = async (): Promise<void> => {
  try {
    await apiClient.get('/auth/logout');
  } catch (error) {
    console.error('Error al notificar logout al servidor:', error);
  } finally {
    // Limpiamos TODOS los datos de sesión del dispositivo
    localStorage.removeItem('byteflow_access_token');
    localStorage.removeItem('byteflow_refresh_token');
  }
};
