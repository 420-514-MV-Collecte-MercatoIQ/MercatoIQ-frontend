export type UserRole = 'user' | 'admin';

export type AuthProviderType = 'local' | 'google';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
  first_name?: string;
  last_name?: string;
  organization?: string;
  avatarUrl?: string;
  provider?: AuthProviderType;
}

export interface AuthResponse {
  access_token: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  organization?: string;
}

export interface GoogleAuthPayload {
  id_token: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface HealthResponse {
  service: string;
  version: string;
  status: string;
  timestamp: string;
}

export interface ApiErrorPayload {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}
