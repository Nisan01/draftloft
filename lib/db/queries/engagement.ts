/**
 * Phase 3 reads and the notification helper. Server-only: used by app/actions/* and pages.
 * Nothing here is cached: responses, reactions and follows change all the time.
 */
import { and, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { articles, comments, follows, notifications, reactions, users } from "@/utils/db/schema/schema";
import { REACTIONS, type ReactionId } from "@/lib/utils/constants";

export type CommentView = {
  id: string;
  parentId: string | null;
  body: string; // empty when removed
  removed: boolean;
  createdAt: string;
  author: { id: string; name: string; username: string | null; image: string | null };
  isStoryAuthor: boolean;
};

/** Responses on one story, oldest first (replies are grouped under their parent by the page). */
export async function getComments(articleId: string, storyAuthorId: string): Promise<CommentView[]> {
  const rows = await getDb()
    .select({
      id: comments.id,
      parentId: comments.parentId,
      body: comments.body,
      deletedAt: comments.deletedAt,
      createdAt: comments.createdAt,
      userId: users.id,
      name: users.name,
      username: users.username,
      image: users.image,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(eq(comments.articleId, articleId))
    .orderBy(comments.createdAt)
    .limit(500);
  // A removed response only stays visible as "removed" while it still has live replies.
  const liveReplies = new Set(rows.filter((r) => r.parentId && !r.deletedAt).map((r) => r.parentId));
  return rows
    .filter((r) => !r.deletedAt || (!r.parentId && liveReplies.has(r.id)))
    .map((r) => ({
      id: r.id,
      parentId: r.parentId,
      body: r.deletedAt ? "" : r.body,
      removed: !!r.deletedAt,
      createdAt: r.createdAt.toISOString(),
      author: r.deletedAt ? { id: "", name: "", username: null, image: null } : { id: r.userId, name: r.name ?? "Reader", username: r.username, image: r.image },
      isStoryAuthor: !r.deletedAt && r.userId === storyAuthorId,
    }));
}

/** Reaction counts for a story (every kind, zero included) and which ones this viewer gave. */
export async function getReactions(articleId: string, viewerId: string | null) {
  const db = getDb();
  const [counts, mine] = await Promise.all([
    db.select({ kind: reactions.kind, n: count() }).from(reactions).where(eq(reactions.articleId, articleId)).groupBy(reactions.kind),
    viewerId ? db.select({ kind: reactions.kind }).from(reactions).where(and(eq(reactions.articleId, articleId), eq(reactions.userId, viewerId))) : Promise.resolve([]),
  ]);
  const by = new Map(counts.map((c) => [c.kind, c.n]));
  return {
    counts: Object.fromEntries(REACTIONS.map((r) => [r.id, by.get(r.id) ?? 0])) as Record<ReactionId, number>,
    mine: mine.map((m) => m.kind as ReactionId),
  };
}

export async function isFollowing(followerId: string | null, writerId: string) {
  if (!followerId || followerId === writerId) return false;
  const [r] = await getDb()
    .select({ x: follows.writerId })
    .from(follows)
    .where(and(eq(follows.followerId, followerId), eq(follows.writerId, writerId)))
    .limit(1);
  return !!r;
}

export async function followCounts(userId: string) {
  const db = getDb();
  const [[followers], [following]] = await Promise.all([
    db.select({ n: count() }).from(follows).where(eq(follows.writerId, userId)),
    db.select({ n: count() }).from(follows).where(eq(follows.followerId, userId)),
  ]);
  return { followers: followers?.n ?? 0, following: following?.n ?? 0 };
}

/* ------------------------------------------------------------------ notifications */

type Notify = {
  userId: string;
  actorId: string;
  type: "comment" | "reply" | "reaction" | "follow" | "new_story";
  articleId?: string | null;
  commentId?: string | null;
};

const sameEvent = (n: Omit<Notify, "commentId">) =>
  and(
    eq(notifications.userId, n.userId),
    eq(notifications.actorId, n.actorId),
    eq(notifications.type, n.type),
    n.articleId ? eq(notifications.articleId, n.articleId) : isNull(notifications.articleId),
  );

/**
 * Record a notification. Never tells people about their own actions. Reactions and follows
 * replace the earlier one from the same person, so toggling does not pile up the list.
 * Failures are logged, never thrown: a missed notification must not undo the action.
 */
export async function notify(n: Notify) {
  if (n.userId === n.actorId) return;
  try {
    const db = getDb();
    if (n.type === "reaction" || n.type === "follow") await db.delete(notifications).where(sameEvent(n));
    await db.insert(notifications).values({ userId: n.userId, actorId: n.actorId, type: n.type, articleId: n.articleId ?? null, commentId: n.commentId ?? null });
  } catch (e) {
    console.error("[notify]", n.type, String((e as Error)?.message ?? e).slice(0, 200));
  }
}

/** Take back a reaction/follow notification when the person undoes it (only while unread). */
export async function unnotify(n: Omit<Notify, "commentId">) {
  try {
    await getDb()
      .delete(notifications)
      .where(and(sameEvent(n), isNull(notifications.readAt)));
  } catch {}
}

/** Tell every follower of a writer about a new story (one insert). */
export async function notifyFollowersOfStory(writerId: string, articleId: string) {
  try {
    const db = getDb();
    const fans = await db.select({ id: follows.followerId }).from(follows).where(eq(follows.writerId, writerId)).limit(5000);
    if (fans.length) await db.insert(notifications).values(fans.map((f) => ({ userId: f.id, actorId: writerId, type: "new_story" as const, articleId })));
  } catch (e) {
    console.error("[notifyFollowers]", String((e as Error)?.message ?? e).slice(0, 200));
  }
}

export type NotificationView = {
  id: string;
  type: Notify["type"];
  unread: boolean;
  createdAt: string;
  actor: { name: string; username: string | null; image: string | null } | null;
  story: { slug: string; title: string } | null;
  excerpt: string | null; // the response text, for comment and reply
};

export async function getNotifications(userId: string, limit = 60): Promise<NotificationView[]> {
  const rows = await getDb()
    .select({
      id: notifications.id,
      type: notifications.type,
      readAt: notifications.readAt,
      createdAt: notifications.createdAt,
      actorName: users.name,
      actorUsername: users.username,
      actorImage: users.image,
      slug: articles.slug,
      title: articles.title,
      body: comments.body,
      commentDeleted: comments.deletedAt,
    })
    .from(notifications)
    .leftJoin(users, eq(users.id, notifications.actorId))
    .leftJoin(articles, eq(articles.id, notifications.articleId))
    .leftJoin(comments, eq(comments.id, notifications.commentId))
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    unread: !r.readAt,
    createdAt: r.createdAt.toISOString(),
    actor: r.actorName || r.actorUsername ? { name: r.actorName ?? r.actorUsername ?? "Someone", username: r.actorUsername, image: r.actorImage } : null,
    story: r.slug ? { slug: r.slug, title: r.title ?? "" } : null,
    excerpt: r.body && !r.commentDeleted ? r.body.slice(0, 180) : null,
  }));
}

export async function countUnread(userId: string) {
  const [r] = await getDb()
    .select({ n: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  return r?.n ?? 0;
}

export async function markRead(userId: string, ids?: string[]) {
  await getDb()
    .update(notifications)
    .set({ readAt: sql`now()` })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt), ...(ids?.length ? [inArray(notifications.id, ids)] : [])));
}

/**
 * Responses, reactions and follow state for one story (served by GET /api/engagement/[slug];
 * a route rather than a server action because Next runs a page's server actions one at a time,
 * and this should not wait behind the reader's own loads).
 */
export async function getEngagement(slug: string, viewerP: Promise<{ id: string; role: string } | null>) {
  // the story and the session are looked up at the same time
  const [[story], viewer] = await Promise.all([
    getDb()
      .select({ id: articles.id, authorId: articles.authorId })
      .from(articles)
      .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
      .limit(1),
    viewerP,
  ]);
  if (!story) return null;
  const [list, reacts, following] = await Promise.all([getComments(story.id, story.authorId), getReactions(story.id, viewer?.id ?? null), isFollowing(viewer?.id ?? null, story.authorId)]);
  return { viewer, authorId: story.authorId, comments: list, reactions: reacts, following };
}
export type Engagement = NonNullable<Awaited<ReturnType<typeof getEngagement>>>;
