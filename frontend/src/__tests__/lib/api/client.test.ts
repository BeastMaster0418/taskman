import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiFetch } from "../../../lib/api/client";
import { ApiError } from "../../../lib/api/errors";

const CSRF_TOKEN = "testcsrftoken";

function mockFetch(
  body: unknown,
  status = 200,
  ok = true
): ReturnType<typeof vi.fn> {
  const mockFn = vi.fn().mockResolvedValue({
    ok,
    status,
    json: async () => body,
  });
  global.fetch = mockFn;
  return mockFn;
}

describe("apiFetch", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    Object.defineProperty(document, "cookie", {
      value: `csrftoken=${CSRF_TOKEN}`,
      configurable: true,
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("makes GET request with credentials: include", async () => {
    const mock = mockFetch({ id: "1" });
    await apiFetch("/api/test/");
    expect(mock).toHaveBeenCalledWith(
      "http://localhost:8000/api/test/",
      expect.objectContaining({ method: "GET", credentials: "include" })
    );
  });

  it("returns parsed JSON for 200 response", async () => {
    mockFetch({ taskTotal: 10, taskOpen: 5, taskOverdue: 1 });
    const result = await apiFetch("/api/home/summary/");
    expect(result).toEqual({ taskTotal: 10, taskOpen: 5, taskOverdue: 1 });
  });

  it("returns undefined for 204 No Content", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    const result = await apiFetch("/api/auth/logout/", { method: "POST" });
    expect(result).toBeUndefined();
  });

  it("adds Content-Type header when body is provided", async () => {
    const mock = mockFetch({ user: { id: "1" } });
    await apiFetch("/api/auth/login/", {
      method: "POST",
      body: { email: "a@example.com", password: "pass" },
    });
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json"
    );
  });

  it("adds X-CSRFToken for POST mutation", async () => {
    const mock = mockFetch({ user: { id: "1" } });
    await apiFetch("/api/auth/login/", {
      method: "POST",
      body: { email: "a@example.com", password: "pass" },
    });
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-CSRFToken"]).toBe(
      CSRF_TOKEN
    );
  });

  it("adds X-CSRFToken for PATCH mutation", async () => {
    const mock = mockFetch({ id: "tsk_1" });
    await apiFetch("/api/tasks/tsk_1/", {
      method: "PATCH",
      body: { status: "done" },
    });
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-CSRFToken"]).toBe(
      CSRF_TOKEN
    );
  });

  it("adds X-CSRFToken for DELETE mutation", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    const mock = global.fetch as ReturnType<typeof vi.fn>;
    await apiFetch("/api/tasks/tsk_1/", { method: "DELETE" });
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-CSRFToken"]).toBe(
      CSRF_TOKEN
    );
  });

  it("does not add X-CSRFToken for GET request", async () => {
    const mock = mockFetch({ results: [] });
    await apiFetch("/api/tasks/");
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-CSRFToken"]).toBeUndefined();
  });

  it("serializes body as JSON string", async () => {
    const mock = mockFetch({ user: { id: "1" } });
    const body = { email: "a@example.com", password: "pass" };
    await apiFetch("/api/auth/login/", { method: "POST", body });
    const [, init] = mock.mock.calls[0] as [string, RequestInit];
    expect(init.body).toBe(JSON.stringify(body));
  });

  it("appends query parameters to URL", async () => {
    const mock = mockFetch({ results: [], count: 0 });
    await apiFetch("/api/tasks/", { params: { status: "todo", page: 2 } });
    const [url] = mock.mock.calls[0] as [string];
    expect(url).toContain("status=todo");
    expect(url).toContain("page=2");
  });

  it("omits undefined and null query parameters", async () => {
    const mock = mockFetch({ results: [], count: 0 });
    await apiFetch("/api/tasks/", {
      params: { status: undefined, page: null },
    });
    const [url] = mock.mock.calls[0] as [string];
    expect(url).not.toContain("status=");
    expect(url).not.toContain("page=");
  });

  it("throws ApiError for 401 response", async () => {
    mockFetch(
      { code: "UNAUTHENTICATED", message: "ログインしてください" },
      401,
      false
    );
    await expect(apiFetch("/api/auth/me/")).rejects.toBeInstanceOf(ApiError);
  });

  it("throws ApiError with correct properties for 400 VALIDATION_ERROR", async () => {
    mockFetch(
      {
        code: "VALIDATION_ERROR",
        message: "入力内容を確認してください",
        details: { email: ["必須です"] },
      },
      400,
      false
    );
    try {
      await apiFetch("/api/auth/login/", {
        method: "POST",
        body: { email: "", password: "" },
      });
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      const err = e as ApiError;
      expect(err.status).toBe(400);
      expect(err.code).toBe("VALIDATION_ERROR");
      expect(err.details).toEqual({ email: ["必須です"] });
    }
  });

  it("throws ApiError for 500 response", async () => {
    mockFetch(
      { code: "INTERNAL_SERVER_ERROR", message: "error" },
      500,
      false
    );
    await expect(apiFetch("/api/test/")).rejects.toBeInstanceOf(ApiError);
  });
});
