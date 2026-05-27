import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { fetchCurrentUser } from "@/lib/server/fetchCurrentUser";
import AuthenticatedPageShell from "@/components/layout/AuthenticatedPageShell";

export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await fetchCurrentUser();
  if (!user) redirect("/login");

  return (
    <AuthenticatedPageShell user={user}>{children}</AuthenticatedPageShell>
  );
}
