"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/api/auth";
import { isApiError } from "@/lib/api/errors";
import type { CurrentUser } from "@/lib/api/types";

type Props = {
  user: CurrentUser;
};

export default function AppHeader({ user }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      router.push("/login");
    } catch (err) {
      if (isApiError(err) && err.isUnauthenticated()) {
        router.push("/login");
        return;
      }
      if (isApiError(err) && err.isCsrfFailed()) {
        setLogoutError("再読み込みして再度お試しください");
      } else {
        setLogoutError("時間をおいて再度お試しください");
      }
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(path: string): boolean {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  }

  return (
    <>
      {logoutError && (
        <div className="app-header-error" role="alert">
          {logoutError}
        </div>
      )}
      <header className="app-header">
        <div className="app-header-inner">
          <Link href="/" className="app-header-brand">
            Task Management
          </Link>
          <nav className="app-nav" aria-label="メインナビゲーション">
            <Link
              href="/"
              className={`app-nav-link${isActive("/") ? " app-nav-link--active" : ""}`}
              aria-current={isActive("/") ? "page" : undefined}
            >
              ホーム
            </Link>
            <Link
              href="/tasks"
              className={`app-nav-link${isActive("/tasks") ? " app-nav-link--active" : ""}`}
              aria-current={isActive("/tasks") ? "page" : undefined}
            >
              タスク
            </Link>
          </nav>
          <div className="app-header-user">
            <span className="app-header-username">{user.displayName}</span>
            <button
              type="button"
              className="app-header-logout"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "ログアウト中..." : "ログアウト"}
            </button>
          </div>
          <button
            type="button"
            className="app-menu-btn"
            aria-label="メニューを開く"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span
              className={`app-menu-icon${menuOpen ? " app-menu-icon--open" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
        {menuOpen && (
          <nav
            id="mobile-menu"
            className="app-mobile-menu"
            aria-label="モバイルメニュー"
          >
            <Link
              href="/"
              className={`app-mobile-nav-link${isActive("/") ? " app-mobile-nav-link--active" : ""}`}
              aria-current={isActive("/") ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              ホーム
            </Link>
            <Link
              href="/tasks"
              className={`app-mobile-nav-link${isActive("/tasks") ? " app-mobile-nav-link--active" : ""}`}
              aria-current={isActive("/tasks") ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              タスク
            </Link>
            <button
              type="button"
              className="app-mobile-nav-link app-mobile-logout"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "ログアウト中..." : "ログアウト"}
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
