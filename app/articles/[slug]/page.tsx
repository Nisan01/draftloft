import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReaderPage } from "@/components/reader/reader-page";
import { getArticleForReader } from "@/lib/db/queries/stories";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getArticleForReader((await params).slug);
  return data ? { title: `${data.article.title} · Draftloft`, description: data.article.taste } : {};
}

export default async function ArticlePage({ params }: Props) {
  const data = await getArticleForReader((await params).slug);
  if (!data) notFound();
  return <ReaderPage article={data.article} more={data.more} />;
}
