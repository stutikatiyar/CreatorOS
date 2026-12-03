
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

export interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  isSubmitting: boolean;
  isAuthenticated: boolean;

  error: string | null;
  sessionError: string | null;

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

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );

interface AuthProviderProps {
  children: ReactNode;
}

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

  // Session verification state.
  const [isLoading, setIsLoading] =
    useState(true);

  const [sessionError, setSessionError] =
    useState<string | null>(null);

  // Authentication operation state.
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const operationInProgress = useRef(false);

  const refreshController =
    useRef<AbortController | null>(null);

  /**
   * Cancel an outdated session verification request.
   */
  const cancelRefresh = useCallback(() => {
    refreshController.current?.abort();
    refreshController.current = null;
  }, []);

  /**
   * Restore or verify the current session.
   */
  const refreshUser = useCallback(async () => {
    if (operationInProgress.current) {
      return;
    }

    cancelRefresh();

    const controller = new AbortController();

    refreshController.current = controller;

    setIsLoading(true);
    setSessionError(null);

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

      setUser(null);

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        setSessionError(null);
      } else {
        setSessionError(
          getErrorMessage(error),
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        refreshController.current = null;
      }
    }
  }, [cancelRefresh]);

  /**
   * Restore authentication on provider mount.
   */
  useEffect(() => {
    void refreshUser();

    return () => {
      cancelRefresh();
    };
  }, [refreshUser, cancelRefresh]);

  /**
   * Initialize an authentication operation.
   *
   * A ref prevents concurrent operations before
   * React has completed its next render.
   */
  const beginOperation = useCallback(() => {
    if (operationInProgress.current) {
      throw new Error(
        "Another authentication operation is in progress.",
      );
    }

    operationInProgress.current = true;

    cancelRefresh();

    setIsLoading(false);
    setIsSubmitting(true);
    setError(null);
  }, [cancelRefresh]);

  /**
   * Release the operation lock.
   */
  const finishOperation = useCallback(() => {
    operationInProgress.current = false;
    setIsSubmitting(false);
  }, []);

  /**
   * Authenticate and update the current user.
   */
  const login = useCallback(
    async (
      credentials: UserLoginRequest,
    ): Promise<UserResponse> => {
      beginOperation();

      try {
        const authenticatedUser =
          await authService.login(credentials);

        setUser(authenticatedUser);
        setSessionError(null);

        return authenticatedUser;
      } catch (error: unknown) {
        setError(getErrorMessage(error));
        throw error;
      } finally {
        finishOperation();
      }
    },
    [beginOperation, finishOperation],
  );

  /**
   * Register an account without creating a session.
   */
  const register = useCallback(
    async (
      data: UserRegisterRequest,
    ): Promise<UserResponse> => {
      beginOperation();

      try {
        return await authService.register(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error));
        throw error;
      } finally {
        finishOperation();
      }
    },
    [beginOperation, finishOperation],
  );

  /**
   * Revoke the current server-side session.
   */
  const logout = useCallback(async () => {
    beginOperation();

    try {
      await authService.logout();

      setUser(null);
      setSessionError(null);
    } catch (error: unknown) {
      setError(getErrorMessage(error));
      throw error;
    } finally {
      finishOperation();
    }
  }, [beginOperation, finishOperation]);

  /**
   * Clear operation errors without affecting
   * session verification errors.
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isSubmitting,
      isAuthenticated: user !== null,
      error,
      sessionError,
      login,
      register,
      logout,
      refreshUser,
      clearError,
    }),
    [
      user,
      isLoading,
      isSubmitting,
      error,
      sessionError,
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
