"use server";
/** Phase 3: responses on stories (one level of replies), removing them, and reporting them. */
import { and, count, eq, gte } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { articles, comments, reports } from "@/utils/db/schema/schema";
import { cleanCommentBody, COMMENT_MAX } from "@/lib/validations/comment";
import { getComments, notify, type CommentView } from "@/lib/db/queries/engagement";

const SIGN_IN = { ok: false, signIn: true } as const;
type Result = { ok: true; comments: CommentView[] } | { ok: false; signIn?: true; error?: string };

/** Ten responses in five minutes is plenty for a person; more is almost always a script. */
const BURST = { n: 10, minutes: 5 };

export async function postComment(slug: string, text: string, parentId?: string | null): Promise<Result> {
  const session = await auth();
  if (!session?.user) return SIGN_IN;
  const userId = session.user.id;
  const body = cleanCommentBody(text);
  if (body.length < 2) return { ok: false, error: "Write a little more before posting." };
  if (body.length > COMMENT_MAX) return { ok: false, error: `Responses can be up to ${COMMENT_MAX} characters.` };

  const db = getDb();
  const since = new Date(Date.now() - BURST.minutes * 60_000);
  const [[story], [recent]] = await Promise.all([
    db.select({ id: articles.id, authorId: articles.authorId }).from(articles).where(and(eq(articles.slug, slug), eq(articles.status, "published"))).limit(1),
    db.select({ n: count() }).from(comments).where(and(eq(comments.userId, userId), gte(comments.createdAt, since))),
  ]);
  if (!story) return { ok: false, error: "This story is no longer available." };
  if ((recent?.n ?? 0) >= BURST.n) return { ok: false, error: "You are responding very quickly. Wait a few minutes and try again." };

  // Replies attach to a top-level response on the same story (replies to replies join that thread).
  let parent: { id: string; userId: string } | null = null;
  if (parentId) {
    const [p] = await db
      .select({ id: comments.id, parentId: comments.parentId, userId: comments.userId, deletedAt: comments.deletedAt })
      .from(comments)
      .where(and(eq(comments.id, parentId), eq(comments.articleId, story.id)))
      .limit(1);
    if (!p || p.deletedAt) return { ok: false, error: "That response was removed." };
    if (p.parentId) {
      const [top] = await db.select({ id: comments.id, userId: comments.userId }).from(comments).where(eq(comments.id, p.parentId)).limit(1);
      parent = top ? { id: top.id, userId: p.userId } : null; // still tell the person being answered
    } else parent = { id: p.id, userId: p.userId };
  }

  const [row] = await db.insert(comments).values({ articleId: story.id, userId, parentId: parent?.id ?? null, body }).returning({ id: comments.id });

  if (parent) await notify({ userId: parent.userId, actorId: userId, type: "reply", articleId: story.id, commentId: row.id });
  // The writer hears about every response on their story, unless they were just told as the one answered.
  if (!parent || parent.userId !== story.authorId) await notify({ userId: story.authorId, actorId: userId, type: "comment", articleId: story.id, commentId: row.id });

  return { ok: true, comments: await getComments(story.id, story.authorId) };
}

/** Remove a response: its writer, the story's writer, or an admin may do this. */
export async function deleteComment(id: string): Promise<Result> {
  const session = await auth();
  if (!session?.user) return SIGN_IN;
  const db = getDb();
  const [c] = await db
    .select({ id: comments.id, userId: comments.userId, articleId: comments.articleId, storyAuthor: articles.authorId })
    .from(comments)
    .innerJoin(articles, eq(articles.id, comments.articleId))
    .where(eq(comments.id, id))
    .limit(1);
  if (!c) return { ok: false, error: "That response is already gone." };
  const me = session.user;
  if (c.userId !== me.id && c.storyAuthor !== me.id && me.role !== "admin") return { ok: false, error: "You can only remove your own responses." };
  // Soft delete keeps a thread readable when the response has replies; getComments hides it otherwise.
  await db.update(comments).set({ deletedAt: new Date() }).where(eq(comments.id, id));
  return { ok: true, comments: await getComments(c.articleId, c.storyAuthor) };
}

/** Flag a response for the admins. Reporting the same response twice changes nothing. */
export async function reportComment(id: string, reason: string) {
  const session = await auth();
  if (!session?.user) return SIGN_IN;
  const db = getDb();
  const [c] = await db.select({ userId: comments.userId }).from(comments).where(eq(comments.id, id)).limit(1);
  if (!c) return { ok: false };
  if (c.userId === session.user.id) return { ok: false };
  await db
    .insert(reports)
    .values({ reporterId: session.user.id, commentId: id, reason: reason.trim().slice(0, 300) })
    .onConflictDoNothing();
  return { ok: true };
}
