
import type { ReactNode } from "react";

import {
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

interface ProtectedRouteProps {
  children: ReactNode;
  fallback: ReactNode;
}

/**
 * Restricts access to authenticated users.
 *
 * Handles session verification independently
 * from login and registration operations.
 *
 * Uses CreatorOS semantic design tokens
 * for consistent light and dark theme styling.
 */
export function ProtectedRoute({
  children,
  fallback,
}: ProtectedRouteProps) {
  const {
    isAuthenticated,
    isLoading,
    sessionError,
    refreshUser,
  } = useAuth();

  // Session restoration is still in progress.
  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-[var(--text)]"
      >
        <LoaderCircle
          size={36}
          className="animate-spin text-[var(--accent)]"
          aria-hidden="true"
        />

        <p className="text-sm text-[var(--secondary)]">
          Checking your session...
        </p>
      </div>
    );
  }

  // Session verification failed.
  if (!isAuthenticated && sessionError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-12 text-[var(--text)]">

        <section className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow)]">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--error)_10%,var(--surface))]">

            <ShieldAlert
              size={36}
              className="text-[var(--error)]"
              aria-hidden="true"
            />

          </div>

          <h1
            className="text-xl font-semibold"
            style={{
              fontFamily: '"Space Grotesk", sans-serif',
            }}
          >
            Authentication unavailable
          </h1>

          <p
            role="alert"
            className="max-w-md text-sm text-[var(--secondary)]"
          >
            {sessionError}
          </p>

          <button
            type="button"
            onClick={() => void refreshUser()}
            className="mt-2 w-full rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Try again
          </button>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-sm text-[var(--secondary)] transition-colors hover:text-[var(--text)]"
          >
            Reload page
          </button>

        </section>
      </div>
    );
  }

  // No authenticated session exists.
  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  // The user is authenticated.
  return <>{children}</>;
}
