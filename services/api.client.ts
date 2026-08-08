import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5842";

/**
 * Cliente HTTP centralizado para ByteFlow POS.
 *
 * Flujo de autenticación:
 * - access_token: guardado en localStorage → inyectado como Authorization header
 * - refresh_token: guardado en localStorage → enviado en body al refrescar
 * - El backend también setea access_token como httpOnly cookie (para SSR/cookies)
 *
 * Flujo de refresh:
 * 1. Petición falla con 401
 * 2. Se lee refresh_token de localStorage
 * 3. Se llama POST /auth/refresh-token con el refresh token
 * 4. El backend devuelve nuevos accessToken + refreshToken
 * 5. Se actualizan en localStorage
 * 6. Se reintenta la petición original automáticamente
 * 7. Si el refresh falla → logout forzado
 */
export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ═══════════════════════════════════════════════════════════════════════════
// 🔄 FLUJO DE REFRESH TOKEN
// Cuando el access token expira (401), se renueva automáticamente usando
// el refresh token. Las peticiones que fallan mientras se renueva se encolan
// y se reintentan todas cuando el refresh termina (éxito o fallo).
// ═══════════════════════════════════════════════════════════════════════════

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

/** Procesa todas las peticiones en cola después de un refresh */
const processPendingQueue = (error: Error | null, newToken: string | null) => {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(newToken!);
  });
  pendingQueue = [];
};

/** Limpia la sesión y redirige al login con aviso de expiración */
const handleForceLogout = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('byteflow_access_token');
    localStorage.removeItem('byteflow_refresh_token');
    if (window.location.pathname !== '/') {
      window.location.href = '/?expired=true';
    }
  }
};

// ─── INTERCEPTOR DE PETICIONES: Inyectar Authorization header ──────────
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('byteflow_access_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── INTERCEPTOR DE RESPUESTAS: Refresh automático + Logout forzado ────
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Solo procesamos 401 y evitamos reintentos infinitos
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Si ya se está renovando, encolamos esta petición
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = localStorage.getItem('byteflow_refresh_token');

    // Si no hay refresh token → logout inmediato
    if (!refreshToken) {
      isRefreshing = false;
      handleForceLogout();
      return Promise.reject(error);
    }

    try {
      // Llamada al endpoint de refresh (fuera del apiClient para evitar loop)
      const { data } = await axios.post<{
        status: string;
        statusCode: number;
        message: string;
        data: { accessToken: string; refreshToken: string };
      }>(`${API_URL}/auth/refresh-token`, { refreshToken });

      const { accessToken, refreshToken: newRefreshToken } = data.data;

      // Actualizamos tokens en localStorage
      localStorage.setItem('byteflow_access_token', accessToken);
      localStorage.setItem('byteflow_refresh_token', newRefreshToken);

      // Procesamos todas las peticiones en cola
      processPendingQueue(null, accessToken);

      // Reintentamos la petición original con el token nuevo
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      // El refresh falló → limpiamos cola y forzamos logout
      const err = refreshError instanceof Error ? refreshError : new Error('Refresh fallido');
      processPendingQueue(err, null);
      handleForceLogout();
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }
);
