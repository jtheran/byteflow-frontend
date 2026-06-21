import { apiClient } from './api.client';
import { LoginResponse } from '../types/auth.types';
import axios from 'axios';

export const loginSubmit = async (email: string, password: string): Promise<LoginResponse> => {
  try {
    // Axios devuelve un objeto con la propiedad { data }, que contiene tu estructura LoginResponse
    const response = await apiClient.post<LoginResponse>('/auth/login', {
      email,
      password,
    });

    return response.data;
    
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    // Validamos si es un error controlado devuelto por Axios (ej: 400, 404, 500)
    if (axios.isAxiosError(error) && error.response) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const errorData = error.response.data as any;
      throw new Error(errorData?.message || 'Error en las credenciales proporcionadas.');
    }
    
    // Fallback ante caídas de red o fallas críticas del servidor
    throw new Error('No se pudo conectar con el servidor del POS.');
  }
};

export const logoutSubmit = async (): Promise<{ success: boolean }> => {
  try {
    const response = await apiClient.post<{ success: boolean }>('/auth/logout');
    return response.data;
  } catch (error) {
    // Si falla el backend por red, igual permitimos que el frontend limpie su estado
    console.error('Error al notificar logout al servidor:', error);
    return { success: false };
  }
};