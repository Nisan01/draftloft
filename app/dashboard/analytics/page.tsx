import { StatCard } from "@/components/ui/stat-card";

export default function WriterAnalyticsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Writer analytics</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <StatCard label="7-day reads" value="4.8k" />
        <StatCard label="Bookmarks" value="892" />
        <StatCard label="Reaction rate" value="18%" />
      </div>
    </main>
  );
}
