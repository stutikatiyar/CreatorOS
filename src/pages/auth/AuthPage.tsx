
import { useState } from "react";

import { LoginPage } from "./LoginPage";
import { RegisterPage } from "./RegisterPage";

import { useAuth } from "../../hooks/useAuth";

type AuthMode = "login" | "register";

/**
 * Manages navigation between authentication pages.
 */
export function AuthPage() {
  const [mode, setMode] =
    useState<AuthMode>("login");

  const { clearError, isSubmitting } = useAuth();

  function navigateTo(nextMode: AuthMode) {
    if (isSubmitting) {
      return;
    }

    clearError();
    setMode(nextMode);
  }

  if (mode === "register") {
    return (
      <RegisterPage
        onNavigateToLogin={() =>
          navigateTo("login")
        }
      />
    );
  }

  return (
    <LoginPage
      onNavigateToRegister={() =>
        navigateTo("register")
      }
    />
  );
}
