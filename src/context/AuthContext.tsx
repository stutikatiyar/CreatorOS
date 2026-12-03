
import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import type { ReactNode } from "react";

import { authService } from "../services/auth.service";
import { ApiError } from "../lib/api-client";

import type {
  UserResponse,
  UserLoginRequest,
  UserRegisterRequest,
} from "../types/auth";

/**
 * Shared authentication state and operations.
 */
export interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  login: (
    credentials: UserLoginRequest,
  ) => Promise<UserResponse>;

  register: (
    data: UserRegisterRequest,
  ) => Promise<UserResponse>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;

  clearError: () => void;
}

/**
 * Undefined indicates that a component is
 * outside the authentication provider.
 */
export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Convert unknown errors into readable messages.
 */
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected authentication error occurred.";
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<UserResponse | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const operationInProgress = useRef(false);

  const refreshController =
    useRef<AbortController | null>(null);

  /**
   * Cancel an outdated profile request.
   */
  const cancelRefresh = useCallback(() => {
    refreshController.current?.abort();
    refreshController.current = null;
  }, []);

  /**
   * Restore or refresh the current session.
   */
  const refreshUser = useCallback(async () => {
    if (operationInProgress.current) {
      return;
    }

    cancelRefresh();

    const controller = new AbortController();

    refreshController.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const currentUser =
        await authService.getCurrentUser(
          controller.signal,
        );

      if (!controller.signal.aborted) {
        setUser(currentUser);
      }
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        setUser(null);
      } else {
        setUser(null);
        setError(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        refreshController.current = null;
      }
    }
  }, [cancelRefresh]);

  /**
   * Restore the session when the provider mounts.
   */
  useEffect(() => {
    void refreshUser();

    return () => {
      cancelRefresh();
    };
  }, [refreshUser, cancelRefresh]);

  /**
   * Authenticate and update shared user state.
   */
  const login = useCallback(
    async (
      credentials: UserLoginRequest,
    ): Promise<UserResponse> => {
      if (operationInProgress.current) {
        throw new Error(
          "Another authentication operation is in progress.",
        );
      }

      operationInProgress.current = true;

      cancelRefresh();
      setIsLoading(true);
      setError(null);

      try {
        const authenticatedUser =
          await authService.login(credentials);

        setUser(authenticatedUser);

        return authenticatedUser;
      } catch (error: unknown) {
        setError(getErrorMessage(error));
        throw error;
      } finally {
        operationInProgress.current = false;
        setIsLoading(false);
      }
    },
    [cancelRefresh],
  );

  /**
   * Register an account without automatically
   * establishing an authenticated session.
   */
  const register = useCallback(
    async (
      data: UserRegisterRequest,
    ): Promise<UserResponse> => {
      if (operationInProgress.current) {
        throw new Error(
          "Another authentication operation is in progress.",
        );
      }

      operationInProgress.current = true;

      cancelRefresh();
      setIsLoading(true);
      setError(null);

      try {
        return await authService.register(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error));
        throw error;
      } finally {
        operationInProgress.current = false;
        setIsLoading(false);
      }
    },
    [cancelRefresh],
  );

  /**
   * Revoke the server session and clear
   * the authenticated user from React state.
   */
  const logout = useCallback(async () => {
    if (operationInProgress.current) {
      throw new Error(
        "Another authentication operation is in progress.",
      );
    }

    operationInProgress.current = true;

    cancelRefresh();
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();

      setUser(null);
    } catch (error: unknown) {
      setError(getErrorMessage(error));
      throw error;
    } finally {
      operationInProgress.current = false;
      setIsLoading(false);
    }
  }, [cancelRefresh]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Memoize the context value to avoid
   * unnecessary identity changes.
   */
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      error,
      login,
      register,
      logout,
      refreshUser,
      clearError,
    }),
    [
      user,
      isLoading,
      error,
      login,
      register,
      logout,
      refreshUser,
      clearError,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
