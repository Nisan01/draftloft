import { ArticleCard } from "@/components/ui/article-card";
import { featuredArticles } from "@/lib/utils/mock-data";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = featuredArticles.filter((article) => article.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Search</h1>
      <form className="mt-6">
        <input className="min-h-12 w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-4" name="q" placeholder="Search articles, tags, writers" defaultValue={q} />
      </form>
      <div className="mt-8 grid gap-5">
        {(q ? results : featuredArticles).map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
