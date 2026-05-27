import { redirect } from "next/navigation";
import { fetchCurrentUser } from "@/lib/server/fetchCurrentUser";
import AuthenticatedPageShell from "@/components/layout/AuthenticatedPageShell";
import HomeSummary from "@/components/home/HomeSummary";

export default async function HomePage() {
  const user = await fetchCurrentUser();
  if (!user) redirect("/login");

  return (
    <AuthenticatedPageShell user={user}>
      <section className="content-section">
        <HomeSummary user={user} />
        {/* <h1>ホーム</h1>
        <p>ホーム画面は後続 issue で実装します。</p> */}
      </section>
    </AuthenticatedPageShell>
  );
}
