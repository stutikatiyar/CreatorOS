
/**
 * CreatorOS authentication data contracts.
 *
 * These interfaces correspond to the FastAPI
 * authentication request and response schemas.
 */

/**
 * Payload for POST /api/auth/register.
 */
export interface UserRegisterRequest {
  full_name: string;
  email: string;
  password: string;
}

/**
 * Payload for POST /api/auth/login.
 */
export interface UserLoginRequest {
  email: string;
  password: string;
}

/**
 * Public user data returned by the backend.
 *
 * Sensitive fields such as password hashes and
 * session tokens must never be included.
 */
export interface UserResponse {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Response from POST /api/auth/logout.
 */
export interface LogoutResponse {
  message: string;
}
