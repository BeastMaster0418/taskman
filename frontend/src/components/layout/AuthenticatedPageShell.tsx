import type { ReactNode } from "react";
import type { CurrentUser } from "@/lib/api/types";
import AppHeader from "./AppHeader";
import AppFooter from "./AppFooter";

type Props = {
  user: CurrentUser;
  children: ReactNode;
};

export default function AuthenticatedPageShell({ user, children }: Props) {
  return (
    <div className="app-shell">
      <AppHeader user={user} />
      <main className="app-main">{children}</main>
      <AppFooter />
    </div>
  );
}
