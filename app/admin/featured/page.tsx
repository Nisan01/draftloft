import { ArticleCard } from "@/components/ui/article-card";
import { featuredArticles } from "@/lib/utils/mock-data";

export default function FeaturedPage() {
  return (
    <main>
      <h1 className="text-4xl font-semibold">Featured content</h1>
      <div className="mt-8 grid gap-4">
        {featuredArticles.slice(0, 3).map((article) => <ArticleCard article={article} key={article.slug} compact />)}
      </div>
    </main>
  );
}
