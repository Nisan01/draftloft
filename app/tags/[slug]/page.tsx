import { ArticleCard } from "@/components/ui/article-card";
import { getArticlesByTag } from "@/lib/db/queries/tags";

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articles = await getArticlesByTag(slug);
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">#{slug}</h1>
      <div className="mt-8 grid gap-5">
        {articles.map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
