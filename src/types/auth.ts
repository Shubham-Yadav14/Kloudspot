export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  authenticated: true;
  user: AuthUser;
}

export interface AuthUser {
  email: string | null;
  role: string | null;
  exp: number | null;
}

