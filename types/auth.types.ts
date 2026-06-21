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