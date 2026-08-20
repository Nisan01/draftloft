import { ArticleCard } from "@/components/ui/article-card";
import { featuredArticles } from "@/lib/utils/mock-data";

export default function FeedPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Your feed</h1>
      <p className="mt-3 text-[var(--muted)]">Followed writers and tags will mix with platform trending articles.</p>
      <div className="mt-8 grid gap-5">
        {featuredArticles.map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
