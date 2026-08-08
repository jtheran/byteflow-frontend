export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
}

/**
 * Respuesta de POST /auth/login.
 * El backend devuelve user + tokens en el body,
 * Y establece access_token como httpOnly cookie vía Set-Cookie.
 */
export interface LoginResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    user: UserSession;
    accessToken: string;
    refreshToken: string;
  };
}

/**
 * Respuesta de GET /auth/me.
 * El backend valida la cookie/header access_token y devuelve el perfil.
 */
export interface UserResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    user: UserSession;
  };
}
