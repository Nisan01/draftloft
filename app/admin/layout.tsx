import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { SiteHeader } from "@/components/site/header";
import { AdminNav } from "@/components/admin/admin-nav";
import { getDb } from "@/lib/db";
import { reports } from "@/utils/db/schema/schema";
import { isNull, sql } from "drizzle-orm";
import "@/components/landing/landing.css";
import "@/components/explore/explore.css";
import "@/components/account/account.css";
import "@/components/admin/admin.css";

export const metadata: Metadata = { title: "Admin · Draftloft", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "admin") notFound(); // do not reveal the admin area to others
  const [open] = await getDb()
    .select({ n: sql<number>`count(distinct ${reports.commentId})::int` })
    .from(reports)
    .where(isNull(reports.resolvedAt));

  return (
    <div className="landing explore account-page admin">
      <SiteHeader />
      <div className="ad-shell">
        <AdminNav openReports={open?.n ?? 0} />
        <main className="ad-main">{children}</main>
      </div>
    </div>
  );
}
