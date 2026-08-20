import { ArticleCard } from "@/components/ui/article-card";
import { getWriterByUsername } from "@/lib/db/queries/users";
import { featuredArticles } from "@/lib/utils/mock-data";

export default async function WriterProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const writer = await getWriterByUsername(username);
  const articles = featuredArticles.filter((article) => article.authorSlug === username);
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:px-10">
      <section className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="text-4xl font-semibold">{writer?.displayName ?? username}</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">{writer?.bio ?? "Writer profile"}</p>
      </section>
      <div className="mt-8 grid gap-5">
        {articles.map((article) => <ArticleCard article={article} key={article.slug} />)}
      </div>
    </main>
  );
}
