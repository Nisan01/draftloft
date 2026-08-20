import Link from "next/link";
import { trendingTopics } from "@/lib/utils/mock-data";

export default function TagsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Topics</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {trendingTopics.map((topic) => (
          <Link className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5" href={`/tags/${topic.slug}`} key={topic.slug}>
            <h2 className="text-2xl font-semibold">{topic.name}</h2>
            <p className="mt-2 text-[var(--muted)]">{topic.count} articles</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
