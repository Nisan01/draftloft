import { notFound } from "next/navigation";
import { ArticleReader } from "@/app/_reader/article-reader";
import { CommentThread } from "@/app/_reader/comment-thread";
import { ReactionBar } from "@/app/_reader/reaction-bar";
import { getArticleBySlug } from "@/lib/db/queries/articles";

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:px-10">
      <ArticleReader article={article} />
      <ReactionBar />
      <CommentThread />
    </main>
  );
}
