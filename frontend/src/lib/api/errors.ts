import type { ApiErrorResponse } from "./types";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  isUnauthenticated(): boolean {
    return this.status === 401;
  }

  isForbidden(): boolean {
    return this.status === 403;
  }

  isNotFound(): boolean {
    return this.status === 404;
  }

  isValidationError(): boolean {
    return this.code === "VALIDATION_ERROR";
  }

  isCsrfFailed(): boolean {
    return this.code === "CSRF_FAILED";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export async function toApiError(response: Response): Promise<ApiError> {
  let body: ApiErrorResponse;
  try {
    body = (await response.json()) as ApiErrorResponse;
  } catch {
    body = { code: "INTERNAL_SERVER_ERROR", message: response.statusText };
  }
  return new ApiError(response.status, body.code, body.message, body.details);
}
