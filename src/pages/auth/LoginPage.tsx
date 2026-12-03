
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

interface LoginPageProps {
  onNavigateToRegister: () => void;
}

export function LoginPage({
  onNavigateToRegister,
}: LoginPageProps) {
  const { login, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [formError, setFormError] =
    useState<string | null>(null);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setFormError(null);
    clearError();

    if (!email.trim() || !password) {
      setFormError(
        "Please enter your email and password.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (error: unknown) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] px-5 py-12 text-[var(--text)]">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--accent)] opacity-[0.07] blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[var(--audio)] opacity-[0.06] blur-[120px]"
      />

      <section className="relative w-full max-w-md">

        {/* CreatorOS brand */}
        <div className="mb-8 text-center">

          <div
            aria-hidden="true"
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="brand-mark">
              <span />
              <span />
              <span />
            </div>
          </div>

          <h1
            className="text-3xl font-bold tracking-tight"
            style={{
              fontFamily: '"Space Grotesk", sans-serif',
            }}
          >
            Creator
            <span className="text-[var(--accent)]">
              OS
            </span>
          </h1>

          <p className="mt-2 text-sm text-[var(--secondary)]">
            Your intelligent creative workspace.
          </p>
        </div>

        {/* Login card */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow)] sm:p-9">

          <h2
            className="text-2xl font-semibold"
            style={{
              fontFamily: '"Space Grotesk", sans-serif',
            }}
          >
            Welcome back
          </h2>

          <p className="mt-2 text-sm text-[var(--secondary)]">
            Sign in to continue creating.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--error)] bg-[color-mix(in_srgb,var(--error)_8%,var(--surface))] p-3 text-sm text-[var(--text)]"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-[var(--error)]"
                aria-hidden="true"
              />

              <span>{formError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-5"
          >

            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  required
                  maxLength={255}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--elevated)] py-3 pl-11 pr-4 text-sm text-[var(--text)] transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="login-password"
                  name="password"
                  type={
                    showPassword ? "text" : "password"
                  }
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                  maxLength={128}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--elevated)] py-3 pl-11 pr-12 text-sm text-[var(--text)] transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--text)]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-semibold text-[var(--accent-text)] transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-[var(--border)] pt-6 text-center text-sm text-[var(--secondary)]">
            Don't have an account?{" "}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                clearError();
                onNavigateToRegister();
              }}
              className="font-semibold text-[var(--accent)] transition hover:text-[var(--accent-hover)] disabled:opacity-60"
            >
              Create account
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[var(--muted)]">
          Your creativity. Your workspace. Your control.
        </p>
      </section>
    </main>
  );
}
