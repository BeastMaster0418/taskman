import { apiFetch } from "./client";
import type { CurrentUser, LoginResponse } from "./types";

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/api/auth/login/", {
    method: "POST",
    body: { email, password },
  });
}

export async function logout(): Promise<void> {
  return apiFetch<void>("/api/auth/logout/", { method: "POST" });
}

export async function getCurrentUser(): Promise<{ user: CurrentUser }> {
  return apiFetch<{ user: CurrentUser }>("/api/auth/me/");
}
