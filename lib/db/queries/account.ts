/**
 * Phase 2: everything the Account page shows for one user, fetched in parallel (one round trip
 * of waiting). Not cached: it changes every time the user reads or saves something.
 */
import { and, count, desc, eq, gt, gte, lt, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { articles, bookmarks, comments, follows, highlights, reactions, readingPreferences, readingProgress, rooms, userRooms, users } from "@/utils/db/schema/schema";
import type { Room, Story } from "@/components/explore/content";
import { storyColumns, toStory } from "./stories";
import { countUnread } from "./engagement";

const withStory = () => getDb().select(storyColumns);

export type AccountData = Awaited<ReturnType<typeof getAccountData>>;

export async function getAccountData(userId: string) {
  const db = getDb();
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [[profile], saved, hls, reading, history, [monthCount], myRooms, [prefs], writing, unread, [followers]] = await Promise.all([
    // Profile
    db.select({ name: users.name, username: users.username, bio: users.bio, image: users.image, role: users.role, createdAt: users.createdAt }).from(users).where(eq(users.id, userId)).limit(1),
    // Saved stories, newest first
    withStory()
      .from(bookmarks)
      .innerJoin(articles, eq(articles.id, bookmarks.articleId))
      .innerJoin(users, eq(users.id, articles.authorId))
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(eq(bookmarks.userId, userId))
      .orderBy(desc(bookmarks.createdAt))
      .limit(24),
    // Highlights, newest first
    db
      .select({ slug: articles.slug, title: articles.title, author: users.name, text: highlights.text, color: highlights.color })
      .from(highlights)
      .innerJoin(articles, eq(articles.id, highlights.articleId))
      .innerJoin(users, eq(users.id, articles.authorId))
      .where(eq(highlights.userId, userId))
      .orderBy(desc(highlights.createdAt))
      .limit(12),
    // Continue reading: started but not finished
    db
      .select({ ...storyColumns, progress: readingProgress.progress })
      .from(readingProgress)
      .innerJoin(articles, eq(articles.id, readingProgress.articleId))
      .innerJoin(users, eq(users.id, articles.authorId))
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(and(eq(readingProgress.userId, userId), gt(readingProgress.progress, 0.03), lt(readingProgress.progress, 0.98)))
      .orderBy(desc(readingProgress.updatedAt))
      .limit(6),
    // Reading history: last stories opened
    db
      .select({ ...storyColumns, progress: readingProgress.progress, at: readingProgress.updatedAt })
      .from(readingProgress)
      .innerJoin(articles, eq(articles.id, readingProgress.articleId))
      .innerJoin(users, eq(users.id, articles.authorId))
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(eq(readingProgress.userId, userId))
      .orderBy(desc(readingProgress.updatedAt))
      .limit(8),
    db.select({ n: count() }).from(readingProgress).where(and(eq(readingProgress.userId, userId), gte(readingProgress.updatedAt, monthStart))),
    db.select({ name: rooms.name }).from(userRooms).innerJoin(rooms, eq(rooms.id, userRooms.roomId)).where(eq(userRooms.userId, userId)).orderBy(rooms.sortOrder),
    db.select({ prefs: readingPreferences.prefs }).from(readingPreferences).where(eq(readingPreferences.userId, userId)).limit(1),
    // My writing: every story with how readers took it
    db
      .select({
        slug: articles.slug,
        title: articles.title,
        status: articles.status,
        image: articles.coverImage,
        room: rooms.name,
        publishedAt: articles.publishedAt,
        updatedAt: articles.updatedAt,
        readTime: articles.readTime,
        reads: sql<number>`(select count(*)::int from ${readingProgress} where ${readingProgress.articleId} = ${articles.id})`,
        reactions: sql<number>`(select count(*)::int from ${reactions} where ${reactions.articleId} = ${articles.id})`,
        responses: sql<number>`(select count(*)::int from ${comments} where ${comments.articleId} = ${articles.id} and ${comments.deletedAt} is null)`,
        saves: sql<number>`(select count(*)::int from ${bookmarks} where ${bookmarks.articleId} = ${articles.id})`,
      })
      .from(articles)
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(eq(articles.authorId, userId))
      .orderBy(desc(articles.updatedAt))
      .limit(60),
    countUnread(userId),
    db.select({ n: count() }).from(follows).where(eq(follows.writerId, userId)),
  ]);

  return {
    profile: {
      name: profile?.name ?? "",
      username: profile?.username ?? "",
      bio: profile?.bio ?? "",
      image: profile?.image ?? null,
      joined: (profile?.createdAt ?? new Date()).toISOString(),
      role: profile?.role ?? "reader",
    },
    saved: saved.map(toStory),
    highlights: hls.map((h) => ({ ...h, author: h.author ?? "Anonymous" })),
    reading: reading.map((r) => ({ story: toStory(r), progress: r.progress })),
    history: history.map((r) => ({ story: toStory(r) as Story, progress: r.progress, at: r.at.toISOString() })),
    historyThisMonth: monthCount?.n ?? 0,
    myRooms: myRooms.map((r) => r.name as Room),
    prefs: prefs?.prefs ?? null,
    writing: writing.map((w) => ({ ...w, room: (w.room ?? "Lifestyle") as Room, publishedAt: w.publishedAt?.toISOString() ?? null, updatedAt: w.updatedAt.toISOString() })),
    followers: followers?.n ?? 0,
    unread,
  };
}
