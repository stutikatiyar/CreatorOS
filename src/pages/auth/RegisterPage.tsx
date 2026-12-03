
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Sparkles,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../lib/api-client";

interface RegisterPageProps {
  onNavigateToLogin: () => void;
}

export function RegisterPage({
  onNavigateToLogin,
}: RegisterPageProps) {
  const { register, clearError } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [formError, setFormError] =
    useState<string | null>(null);

  const [isRegistered, setIsRegistered] =
    useState(false);

  const passwordChecks = [
    {
      label: "At least 12 characters",
      passed: password.length >= 12,
    },
    {
      label: "Uppercase and lowercase letters",
      passed:
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password),
    },
    {
      label: "At least one number",
      passed: /[0-9]/.test(password),
    },
    {
      label: "At least one special character",
      passed: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const strength = passwordChecks.filter(
    (check) => check.passed,
  ).length;

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-purple-200/30 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 disabled:opacity-60";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setFormError(null);
    clearError();

    if (fullName.trim().length < 2) {
      setFormError(
        "Please enter at least two characters for your name.",
      );
      return;
    }

    if (!email.trim()) {
      setFormError("Please enter your email address.");
      return;
    }

    if (password.length < 12) {
      setFormError(
        "Your password must contain at least 12 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      setPassword("");
      setConfirmPassword("");
      setIsRegistered(true);
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.validationErrors.length > 0
      ) {
        setFormError(
          error.validationErrors
            .map((item) => item.msg)
            .join(" "),
        );
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : "Unable to create your account.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function navigateToLogin() {
    clearError();
    onNavigateToLogin();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0F071C] px-5 py-12 text-white">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-purple-700/20 blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-pink-600/20 blur-[120px]"
      />

      <section className="relative w-full max-w-md">

        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 shadow-lg shadow-purple-900/30">
            <Sparkles size={28} aria-hidden="true" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Creator<span className="text-purple-400">OS</span>
          </h1>

          <p className="mt-2 text-sm text-purple-200/70">
            Your intelligent creative workspace.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl backdrop-blur-xl sm:p-9">

          {isRegistered ? (
            <div
              role="status"
              className="space-y-5 py-6 text-center"
            >
              <CheckCircle2
                size={56}
                className="mx-auto text-emerald-400"
                aria-hidden="true"
              />

              <h2 className="text-2xl font-semibold">
                Account created!
              </h2>

              <p className="text-sm text-purple-200/70">
                Your CreatorOS account is ready.
                Sign in to access your workspace.
              </p>

              <button
                type="button"
                onClick={navigateToLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3.5 font-semibold"
              >
                Continue to sign in
                <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-purple-200/70">
                Start building your creative workspace.
              </p>

              {formError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />

                  <span>{formError}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
              >

                {/* Full name */}
                <div>
                  <label
                    htmlFor="register-name"
                    className="mb-2 block text-sm font-medium text-purple-100"
                  >
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300/60"
                    />

                    <input
                      id="register-name"
                      name="full_name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={fullName}
                      onChange={(event) =>
                        setFullName(event.target.value)
                      }
                      minLength={2}
                      maxLength={100}
                      required
                      disabled={isSubmitting}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="register-email"
                    className="mb-2 block text-sm font-medium text-purple-100"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300/60"
                    />

                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      maxLength={255}
                      required
                      disabled={isSubmitting}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="register-password"
                    className="mb-2 block text-sm font-medium text-purple-100"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300/60"
                    />

                    <input
                      id="register-password"
                      name="password"
                      type={
                        showPassword ? "text" : "password"
                      }
                      autoComplete="new-password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      minLength={12}
                      maxLength={128}
                      required
                      disabled={isSubmitting}
                      aria-describedby="password-guidance"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Hide passwords"
                          : "Show passwords"
                      }
                      aria-pressed={showPassword}
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-300/70 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {/* Password guidance */}
                  <div
                    id="password-guidance"
                    className="mt-3 space-y-2"
                  >
                    <div
                      aria-hidden="true"
                      className="flex gap-1.5"
                    >
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength >= level
                              ? "bg-purple-500"
                              : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs text-purple-200/60">
                      Password checklist: {strength}/4
                    </p>

                    {passwordChecks.map((check) => (
                      <div
                        key={check.label}
                        className={`flex items-center gap-2 text-xs ${
                          check.passed
                            ? "text-emerald-400"
                            : "text-purple-200/50"
                        }`}
                      >
                        <CheckCircle2
                          size={13}
                          aria-hidden="true"
                        />

                        <span>
                          {check.label}
                          {check.passed ? " — met" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="register-confirm-password"
                    className="mb-2 block text-sm font-medium text-purple-100"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300/60"
                    />

                    <input
                      id="register-confirm-password"
                      name="confirm_password"
                      type={
                        showPassword ? "text" : "password"
                      }
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      maxLength={128}
                      required
                      disabled={isSubmitting}
                      className={inputClass}
                    />
                  </div>

                  {confirmPassword &&
                    password !== confirmPassword && (
                      <p className="mt-2 text-xs text-red-400">
                        Passwords do not match.
                      </p>
                    )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3.5 text-sm font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 border-t border-white/10 pt-6 text-center text-sm text-purple-200/70">
                Already have an account?{" "}

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={navigateToLogin}
                  className="font-semibold text-purple-400 hover:text-pink-400 disabled:opacity-60"
                >
                  Sign in
                </button>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-purple-200/40">
          Your creativity. Your workspace. Your control.
        </p>
      </section>
    </main>
  );
}
