import { ArticleCard } from "@/components/ui/article-card";
import { featuredArticles } from "@/lib/utils/mock-data";

export default function BookmarksPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Read later</h1>
      <div className="mt-8 grid gap-5">
        {featuredArticles.slice(0, 2).map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
