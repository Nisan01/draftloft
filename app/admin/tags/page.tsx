import { trendingTopics } from "@/lib/utils/mock-data";

export default function AdminTagsPage() {
  return (
    <main>
      <h1 className="text-4xl font-semibold">Tag management</h1>
      <div className="mt-8 grid gap-3">
        {trendingTopics.map((topic) => (
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4" key={topic.slug}>
            <h2 className="font-semibold">{topic.name}</h2>
            <p className="text-sm text-[var(--muted)]">{topic.count} articles</p>
          </div>
        ))}
      </div>
    </main>
  );
}
