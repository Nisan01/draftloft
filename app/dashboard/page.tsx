import Link from "next/link";
import { StatCard } from "@/components/ui/stat-card";

export default function WriterDashboardPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">Writer dashboard</h1>
          <p className="mt-3 text-[var(--muted)]">Drafts, publishing status, and article analytics.</p>
        </div>
        <Link className="button-primary" href="/write">New article</Link>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard label="Published" value="12" />
        <StatCard label="Drafts" value="4" />
        <StatCard label="Reads" value="18.4k" />
        <StatCard label="Followers" value="934" />
      </div>
    </main>
  );
}
