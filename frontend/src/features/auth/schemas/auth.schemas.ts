import { z } from "zod";

import i18n from "@/i18n";

const email = z.email({ error: () => i18n.t("user:auth.errors.invalidEmail") });

export const signInSchema = z.object({
  email,
  password: z.string().min(1, { error: () => i18n.t("user:auth.errors.passwordRequired") })
});

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, {
        error: (issue) => i18n.t("user:auth.errors.nameTooShort", { count: Number(issue.minimum) })
      }),
    email,
    password: z.string().min(8, {
      error: (issue) =>
        i18n.t("user:auth.errors.passwordTooShort", { count: Number(issue.minimum) })
    }),
    passwordConfirmation: z.string()
  })
  .refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
    path: ["passwordConfirmation"],
    error: () => i18n.t("user:auth.errors.passwordMismatch")
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
