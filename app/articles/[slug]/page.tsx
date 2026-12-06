import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/app/_reader/article-reader";
import { CommentThread } from "@/app/_reader/comment-thread";
import { ReactionBar } from "@/app/_reader/reaction-bar";
import { getArticleBySlug } from "@/lib/db/queries/articles";
import { getArticle, moreFrom } from "@/components/reader/article-data";
import { ReaderPage } from "@/components/reader/reader-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  return a ? { title: `${a.title} · Draftloft`, description: a.taste } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  // Dummy stories from Explore, Rooms and Account (until the database exists).
  const story = getArticle(slug);
  if (story) return <ReaderPage article={story} more={moreFrom(story)} />;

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
