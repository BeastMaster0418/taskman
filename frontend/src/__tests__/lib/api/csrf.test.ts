import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getCsrfToken } from "../../../lib/api/csrf";

describe("getCsrfToken", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("reads csrftoken from cookie when present", async () => {
    Object.defineProperty(document, "cookie", {
      value: "csrftoken=cookietoken123; othercookie=value",
      configurable: true,
    });
    const token = await getCsrfToken();
    expect(token).toBe("cookietoken123");
  });

  it("decodes URL-encoded cookie value", async () => {
    Object.defineProperty(document, "cookie", {
      value: "csrftoken=token%3Dwith%3Dequals",
      configurable: true,
    });
    const token = await getCsrfToken();
    expect(token).toBe("token=with=equals");
  });

  it("fetches from API endpoint when cookie is absent", async () => {
    Object.defineProperty(document, "cookie", {
      value: "",
      configurable: true,
    });
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ csrfToken: "apitoken456" }),
    });

    const token = await getCsrfToken();
    expect(token).toBe("apitoken456");
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/auth/csrf/",
      { credentials: "include" }
    );
  });

  it("throws when API fetch fails", async () => {
    Object.defineProperty(document, "cookie", {
      value: "",
      configurable: true,
    });
    global.fetch = vi.fn().mockResolvedValue({ ok: false });

    await expect(getCsrfToken()).rejects.toThrow("Failed to fetch CSRF token");
  });
});
