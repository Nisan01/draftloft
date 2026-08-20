import { ArticleCard } from "@/components/ui/article-card";
import { featuredArticles } from "@/lib/utils/mock-data";

export default function WriterArticlesPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Published articles</h1>
      <div className="mt-8 grid gap-5">
        {featuredArticles.map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
