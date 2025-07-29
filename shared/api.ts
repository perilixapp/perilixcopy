/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * User data structure
 */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  usage?: {
    totalUsed: number;
    monthlyUsed: number;
    isPremium: boolean;
    canAnalyze: boolean;
    remaining?: number;
    limitMessage?: string;
  };
}

/**
 * Auth request/response types
 */
export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export interface AuthError {
  success: false;
  message: string;
}
