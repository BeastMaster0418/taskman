import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "@/components/login/LoginForm";

const API_BASE_URL =
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8000";

export default async function LoginPage() {
  let isAuthenticated = false;
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    if (allCookies.length > 0) {
      const cookieHeader = allCookies
        .map((c) => `${c.name}=${c.value}`)
        .join("; ");
      const response = await fetch(`${API_BASE_URL}/api/auth/me/`, {
        headers: { Cookie: cookieHeader },
        cache: "no-store",
      });
      isAuthenticated = response.ok;
    }
  } catch {
    // network error or not authenticated — show login form
  }

  if (isAuthenticated) {
    redirect("/");
  }

  return <LoginForm />;
}
