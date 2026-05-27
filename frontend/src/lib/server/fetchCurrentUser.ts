import { cookies } from "next/headers";
import type { CurrentUser } from "@/lib/api/types";

// Server-side: prefer API_BASE_URL (Docker internal DNS) over the public URL.
const API_BASE_URL =
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8000";

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    if (!allCookies.length) return null;
    const cookieHeader = allCookies
      .map((c) => `${c.name}=${c.value}`)
      .join("; ");
    const response = await fetch(`${API_BASE_URL}/api/auth/me/`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { user: CurrentUser };
    return data.user;
  } catch {
    return null;
  }
}
