import { toApiError } from "./errors";
import { getCsrfToken, MUTATION_METHODS } from "./csrf";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

type RequestOptions = {
  method?: string;
  body?: unknown;
  params?: QueryParams;
  headers?: Record<string, string>;
};

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(path, API_BASE_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiFetch<T = void>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, params, headers: extraHeaders = {} } = options;
  const isMutation = MUTATION_METHODS.has(method.toUpperCase());

  const headers: Record<string, string> = { ...extraHeaders };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (isMutation) {
    headers["X-CSRFToken"] = await getCsrfToken();
  }

  const url = buildUrl(path, params);
  const response = await fetch(url, {
    method,
    credentials: "include",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  return response.json() as Promise<T>;
}
