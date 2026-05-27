import { describe, it, expect } from "vitest";
import { ApiError, isApiError, toApiError } from "../../../lib/api/errors";

describe("ApiError", () => {
  it("sets properties correctly", () => {
    const error = new ApiError(401, "UNAUTHENTICATED", "ログインしてください");
    expect(error.status).toBe(401);
    expect(error.code).toBe("UNAUTHENTICATED");
    expect(error.message).toBe("ログインしてください");
    expect(error.name).toBe("ApiError");
    expect(error.details).toBeUndefined();
  });

  it("sets details for validation error", () => {
    const details = { email: ["必須です"] };
    const error = new ApiError(
      400,
      "VALIDATION_ERROR",
      "入力内容を確認してください",
      details
    );
    expect(error.details).toEqual(details);
  });

  it("isUnauthenticated returns true for 401", () => {
    expect(new ApiError(401, "UNAUTHENTICATED", "msg").isUnauthenticated()).toBe(true);
    expect(new ApiError(403, "FORBIDDEN", "msg").isUnauthenticated()).toBe(false);
  });

  it("isForbidden returns true for 403", () => {
    expect(new ApiError(403, "FORBIDDEN", "msg").isForbidden()).toBe(true);
    expect(new ApiError(401, "UNAUTHENTICATED", "msg").isForbidden()).toBe(false);
  });

  it("isNotFound returns true for 404", () => {
    expect(new ApiError(404, "NOT_FOUND", "msg").isNotFound()).toBe(true);
    expect(new ApiError(200, "OK", "msg").isNotFound()).toBe(false);
  });

  it("isValidationError returns true for VALIDATION_ERROR code", () => {
    expect(new ApiError(400, "VALIDATION_ERROR", "msg").isValidationError()).toBe(true);
    expect(new ApiError(400, "OTHER", "msg").isValidationError()).toBe(false);
  });

  it("isCsrfFailed returns true for CSRF_FAILED code", () => {
    expect(new ApiError(403, "CSRF_FAILED", "msg").isCsrfFailed()).toBe(true);
    expect(new ApiError(403, "FORBIDDEN", "msg").isCsrfFailed()).toBe(false);
  });

  it("is an instance of Error", () => {
    expect(new ApiError(400, "CODE", "msg")).toBeInstanceOf(Error);
  });
});

describe("isApiError", () => {
  it("returns true for ApiError", () => {
    expect(isApiError(new ApiError(400, "CODE", "msg"))).toBe(true);
  });

  it("returns false for regular Error", () => {
    expect(isApiError(new Error("msg"))).toBe(false);
  });

  it("returns false for non-error values", () => {
    expect(isApiError(null)).toBe(false);
    expect(isApiError("string")).toBe(false);
    expect(isApiError(42)).toBe(false);
  });
});

describe("toApiError", () => {
  it("parses error response body", async () => {
    const response = new Response(
      JSON.stringify({ code: "NOT_FOUND", message: "見つかりません" }),
      { status: 404 }
    );
    const error = await toApiError(response);
    expect(error.status).toBe(404);
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe("見つかりません");
  });

  it("parses validation error with details", async () => {
    const response = new Response(
      JSON.stringify({
        code: "VALIDATION_ERROR",
        message: "入力内容を確認してください",
        details: { email: ["必須です"], password: ["短すぎます"] },
      }),
      { status: 400 }
    );
    const error = await toApiError(response);
    expect(error.details).toEqual({
      email: ["必須です"],
      password: ["短すぎます"],
    });
  });

  it("falls back to statusText when body is not JSON", async () => {
    const response = new Response("Internal Server Error", {
      status: 500,
      statusText: "Internal Server Error",
    });
    const error = await toApiError(response);
    expect(error.status).toBe(500);
    expect(error.code).toBe("INTERNAL_SERVER_ERROR");
  });
});
