"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api/auth";
import { isApiError } from "@/lib/api/errors";

type FormErrors = {
  email?: string;
  password?: string;
  general?: string;
};

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "メールアドレスを正しく入力してください";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
    return "メールアドレスを正しく入力してください";
  if (trimmed.length > 254) return "メールアドレスを正しく入力してください";
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (!value) return "パスワードを入力してください";
  if (value.length < 8) return "パスワードを入力してください";
  if (value.length > 128) return "パスワードを入力してください";
  return undefined;
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login(email, password);
      router.push("/");
    } catch (err) {
      setPassword("");
      if (isApiError(err)) {
        if (err.isCsrfFailed()) {
          setErrors({ general: "再読み込みして再度お試しください" });
        } else if (
          err.code === "INVALID_CREDENTIALS" ||
          err.isUnauthenticated()
        ) {
          setErrors({
            general: "メールアドレスまたはパスワードが違います",
          });
        } else if (err.isValidationError() && err.details) {
          setErrors({
            email: err.details["email"]?.[0],
            password: err.details["password"]?.[0],
          });
        } else {
          setErrors({ general: "時間をおいて再度お試しください" });
        }
      } else {
        setErrors({ general: "時間をおいて再度お試しください" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="login-panel">
        <h1>ログイン</h1>
        <form onSubmit={handleSubmit} noValidate>
          {errors.general && (
            <p className="form-error" role="alert">
              {errors.general}
            </p>
          )}
          <div className="form-field">
            <label htmlFor="email" className="form-label">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              className={`form-input${errors.email ? " form-input--error" : ""}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={submitting}
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={errors.email ? true : undefined}
            />
            {errors.email && (
              <p id="email-error" className="field-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="password" className="form-label">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              className={`form-input${errors.password ? " form-input--error" : ""}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={submitting}
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={errors.password ? true : undefined}
            />
            {errors.password && (
              <p id="password-error" className="field-error" role="alert">
                {errors.password}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="submit-btn"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? "ログイン中..." : "ログイン"}
          </button>
        </form>
      </section>
    </main>
  );
}
