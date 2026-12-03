
import type { ReactNode } from "react";
import { LoaderCircle, ShieldAlert } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

interface ProtectedRouteProps {
  children: ReactNode;
  fallback: ReactNode;
}

/**
 * Restricts access to authenticated users.
 *
 * Handles session restoration, authentication
 * failures and unauthenticated access.
 */
export function ProtectedRoute({
  children,
  fallback,
}: ProtectedRouteProps) {
  const {
    isAuthenticated,
    isLoading,
    error,
    refreshUser,
  } = useAuth();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0F071C] text-white"
      >
        <LoaderCircle
          size={36}
          className="animate-spin text-purple-400"
          aria-hidden="true"
        />

        <p className="text-sm text-purple-200">
          Checking your session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated && error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0F071C] px-6 text-white">
        <ShieldAlert
          size={40}
          className="text-pink-400"
          aria-hidden="true"
        />

        <h1 className="text-xl font-semibold">
          Authentication unavailable
        </h1>

        <p
          role="alert"
          className="max-w-md text-center text-sm text-purple-200"
        >
          {error}
        </p>

        <button
          type="button"
          onClick={() => void refreshUser()}
          className="rounded-lg bg-purple-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-purple-500"
        >
          Try again
        </button>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-sm text-purple-300 hover:text-white"
        >
          Reload page
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
