import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";

import {
  signInSchema,
  signUpSchema,
  type SignInInput,
  type SignUpInput
} from "@/features/auth/schemas/auth.schemas";
import { authClient } from "@/lib/authClient";

export type AuthMode = "sign-in" | "sign-up";

const initialSignIn: SignInInput = {
  email: "",
  password: ""
};

const initialSignUp: SignUpInput = {
  name: "",
  email: "",
  password: "",
  passwordConfirmation: ""
};

export function useAuthForm() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [signInValues, setSignInValues] = useState(initialSignIn);
  const [signUpValues, setSignUpValues] = useState(initialSignUp);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function getAuthError(
    error: { code?: string; status: number; message?: string },
    fallback: string
  ) {
    if (error.status === 429) return t("errors:429Error");
    if (error.status >= 500) return t("errors:500Error");

    switch (error.code) {
      case "INVALID_EMAIL_OR_PASSWORD":
        return t("user:auth.errors.invalidCredentials");
      case "INVALID_EMAIL":
        return t("user:auth.errors.invalidEmail");
      case "USER_ALREADY_EXISTS":
      case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
        return t("user:auth.errors.accountExists");
      default:
        return error.message ?? fallback;
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = signInSchema.safeParse(signInValues);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("user:auth.errors.invalidForm"));
      return;
    }

    setIsPending(true);

    try {
      const result = await authClient.signIn.email(parsed.data);

      if (result.error) {
        setError(getAuthError(result.error, t("user:auth.errors.invalidCredentials")));
      }
    } catch {
      setError(t("errors:network"));
    } finally {
      setIsPending(false);
    }
  }

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = signUpSchema.safeParse(signUpValues);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("user:auth.errors.invalidForm"));
      return;
    }

    setIsPending(true);

    try {
      const result = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password
      });

      if (result.error) {
        setError(getAuthError(result.error, t("user:auth.errors.registrationFailed")));
      }
    } catch {
      setError(t("errors:network"));
    } finally {
      setIsPending(false);
    }
  }

  return {
    mode,
    changeMode,
    signInValues,
    setSignInValues,
    signUpValues,
    setSignUpValues,
    error,
    isPending,
    signIn,
    signUp
  };
}
