"use server";
/**
 * Phase 3: reactions and following writers, plus everything the reader page needs about them.
 * Visitors can see responses and reaction counts; reacting, responding and following need an account.
 */
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { articles, follows, reactions } from "@/utils/db/schema/schema";
import { isReactionId } from "@/lib/utils/constants";
import { notify, unnotify } from "@/lib/db/queries/engagement";

const SIGN_IN = { ok: false, signIn: true } as const;

async function storyBySlug(slug: string) {
  const [a] = await getDb()
    .select({ id: articles.id, authorId: articles.authorId })
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);
  return a ?? null;
}

/** Give or take back one reaction. */
export async function setReaction(slug: string, kind: string, on: boolean) {
  const session = await auth();
  if (!session?.user) return SIGN_IN;
  if (!isReactionId(kind)) return { ok: false };
  const story = await storyBySlug(slug);
  if (!story) return { ok: false };
  const userId = session.user.id;
  const db = getDb();
  if (on) {
    await db.insert(reactions).values({ userId, articleId: story.id, kind }).onConflictDoNothing();
    await notify({ userId: story.authorId, actorId: userId, type: "reaction", articleId: story.id });
  } else {
    await db.delete(reactions).where(and(eq(reactions.userId, userId), eq(reactions.articleId, story.id), eq(reactions.kind, kind)));
    const [left] = await db.select({ k: reactions.kind }).from(reactions).where(and(eq(reactions.userId, userId), eq(reactions.articleId, story.id))).limit(1);
    if (!left) await unnotify({ userId: story.authorId, actorId: userId, type: "reaction", articleId: story.id });
  }
  return { ok: true };
}

/** Follow or unfollow a writer (by user id). */
export async function setFollow(writerId: string, on: boolean) {
  const session = await auth();
  if (!session?.user) return SIGN_IN;
  const userId = session.user.id;
  if (!writerId || writerId === userId) return { ok: false };
  const db = getDb();
  if (on) {
    const inserted = await db.insert(follows).values({ followerId: userId, writerId }).onConflictDoNothing().returning({ w: follows.writerId });
    if (inserted.length) await notify({ userId: writerId, actorId: userId, type: "follow" });
  } else {
    await db.delete(follows).where(and(eq(follows.followerId, userId), eq(follows.writerId, writerId)));
    await unnotify({ userId: writerId, actorId: userId, type: "follow" });
  }
  return { ok: true };
}
