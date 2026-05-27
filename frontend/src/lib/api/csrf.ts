const CSRF_COOKIE_NAME = "csrftoken";

export const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getCsrfTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CSRF_COOKIE_NAME}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

async function fetchCsrfToken(): Promise<string> {
  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
  const response = await fetch(`${apiBaseUrl}/api/auth/csrf/`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch CSRF token");
  }
  const data = (await response.json()) as { csrfToken: string };
  return data.csrfToken;
}

export async function getCsrfToken(): Promise<string> {
  const fromCookie = getCsrfTokenFromCookie();
  if (fromCookie) return fromCookie;
  return fetchCsrfToken();
}
