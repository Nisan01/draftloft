import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WriterPage } from "@/components/writer/writer-page";
import { requireUserId } from "@/lib/auth/current-user";
import { getArticleForEdit } from "@/lib/db/queries/stories";

export const metadata: Metadata = { title: "Write · Draftloft" };

type Props = { searchParams: Promise<{ edit?: string }> };

/** /write starts or continues the draft on this device; /write?edit=<slug> opens one of your stories. */
export default async function WritePage({ searchParams }: Props) {
  const { edit } = await searchParams;
  // A real session, not just a cookie: the quick check in proxy.ts only sees that one exists.
  const userId = await requireUserId(edit ? `/write?edit=${encodeURIComponent(edit)}` : "/write");
  if (!edit) return <WriterPage />;
  const story = await getArticleForEdit(edit, userId);
  if (!story) notFound();
  return <WriterPage key={story.slug} editing={story} />;
}
