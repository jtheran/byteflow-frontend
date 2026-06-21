import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5842";

export const apiClient = axios.create({
  baseURL: API_URL, // Axios usa baseURL de forma nativa
  timeout: 10000,   // 10 segundos de timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🛡️ INTERCEPTOR DE PETICIONES: Inyectar automáticamente el token JWT
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('byteflow_token');
      
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Puedes reactivar el interceptor de respuestas (Response) aquí si deseas manejar el Refresh Token más adelante
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el servidor responde con 401 (No Autorizado) forzamos el deslogueo
    if (error.response && error.response.status === 401) {
      handleForceLogout();
    }
    return Promise.reject(error);
  }
);

const handleForceLogout = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('byteflow_token');
    localStorage.removeItem('byteflow_refresh_token');
    localStorage.removeItem('byteflow_user');
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login?expired=true';
    }
  }
};