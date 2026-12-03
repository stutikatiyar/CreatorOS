
import { apiRequest } from "../lib/api-client";

import type {
  UserRegisterRequest,
  UserLoginRequest,
  UserResponse,
  LogoutResponse,
} from "../types/auth";

/**
 * Centralized authentication API service.
 *
 * Connects frontend authentication operations
 * to the CreatorOS FastAPI backend.
 */

const AUTH_BASE_PATH = "/api/auth";

/**
 * Register a new user account.
 */
async function register(
  data: UserRegisterRequest,
): Promise<UserResponse> {
  return apiRequest<UserResponse>(
    `${AUTH_BASE_PATH}/register`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Authenticate a user and establish a session.
 */
async function login(
  data: UserLoginRequest,
): Promise<UserResponse> {
  return apiRequest<UserResponse>(
    `${AUTH_BASE_PATH}/login`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Retrieve the currently authenticated user.
 */
async function getCurrentUser(
  signal?: AbortSignal,
): Promise<UserResponse> {
  return apiRequest<UserResponse>(
    `${AUTH_BASE_PATH}/me`,
    {
      method: "GET",
      signal,
    },
  );
}

/**
 * Revoke the current authentication session.
 */
async function logout(): Promise<LogoutResponse> {
  return apiRequest<LogoutResponse>(
    `${AUTH_BASE_PATH}/logout`,
    {
      method: "POST",
    },
  );
}

/**
 * Public authentication service interface.
 */
export const authService = Object.freeze({
  register,
  login,
  getCurrentUser,
  logout,
});
