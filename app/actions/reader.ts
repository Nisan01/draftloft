"use server";
/**
 * Phase 2: everything a reader saves while reading. The browser calls these functions;
 * they run on the server, find the signed-in user, and read or write their rows in Neon.
 * Visitors who are not signed in can read everything but save nothing.
 */
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { getCurrentUserId } from "@/lib/auth/current-user";
import { getDb } from "@/lib/db";
import { articles, bookmarks, highlights, readingPreferences, readingProgress, rooms, userRooms, type StoredLayout, type StoredPrefs } from "@/utils/db/schema/schema";

/** Returned when a visitor tries to save something: the page offers to sign in. */
const SIGN_IN = { ok: false, signIn: true } as const;

export type HighlightInput = { id: string; block: number; start: number; end: number; color: string; text: string };

async function articleIdOf(slug: string) {
  const [a] = await getDb().select({ id: articles.id }).from(articles).where(eq(articles.slug, slug)).limit(1);
  return a?.id ?? null;
}

/** Everything the reader page needs for one story, in one call. */
export async function loadReaderState(slug: string) {
  const [userId, articleId] = await Promise.all([getCurrentUserId(), articleIdOf(slug)]);
  if (!userId) return { signedIn: false, saved: false, highlights: [], progress: 0, prefs: null, layout: null };
  const db = getDb();
  const [prefsRow] = await db.select().from(readingPreferences).where(eq(readingPreferences.userId, userId)).limit(1);
  if (!articleId) return { signedIn: true, saved: false, highlights: [], progress: 0, prefs: prefsRow?.prefs ?? null, layout: prefsRow?.layout ?? null };
  const [[bm], hls, [prog]] = await Promise.all([
    db.select({ x: bookmarks.articleId }).from(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId))).limit(1),
    db
      .select({ id: highlights.id, block: highlights.block, start: highlights.start, end: highlights.end, color: highlights.color, text: highlights.text })
      .from(highlights)
      .where(and(eq(highlights.userId, userId), eq(highlights.articleId, articleId)))
      .orderBy(highlights.block, highlights.start),
    db.select({ p: readingProgress.progress }).from(readingProgress).where(and(eq(readingProgress.userId, userId), eq(readingProgress.articleId, articleId))).limit(1),
  ]);
  return { signedIn: true, saved: !!bm, highlights: hls, progress: prog?.p ?? 0, prefs: prefsRow?.prefs ?? null, layout: prefsRow?.layout ?? null };
}

/** Save or unsave a story. */
export async function setBookmark(slug: string, on: boolean) {
  const [userId, articleId] = await Promise.all([getCurrentUserId(), articleIdOf(slug)]);
  if (!userId) return SIGN_IN;
  if (!articleId) return { ok: false };
  const db = getDb();
  if (on) await db.insert(bookmarks).values({ userId, articleId }).onConflictDoNothing();
  else await db.delete(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)));
  return { ok: true };
}

/** Replace this user's highlights on one story with the list the reader now has. */
export async function saveHighlights(slug: string, list: HighlightInput[]) {
  const [userId, articleId] = await Promise.all([getCurrentUserId(), articleIdOf(slug)]);
  if (!userId) return SIGN_IN;
  if (!articleId) return { ok: false };
  const db = getDb();
  const mine = and(eq(highlights.userId, userId), eq(highlights.articleId, articleId));
  const ids = list.map((h) => h.id);
  await db.delete(highlights).where(ids.length ? and(mine, notInArray(highlights.id, ids)) : mine);
  if (list.length) {
    await db
      .insert(highlights)
      .values(list.map((h) => ({ ...h, text: h.text.slice(0, 2000), userId, articleId })))
      .onConflictDoUpdate({ target: highlights.id, set: { color: sql`excluded.color`, start: sql`excluded.start`, end: sql`excluded."end"`, text: sql`excluded.text` } });
  }
  return { ok: true };
}

/** Remember how far the reader got (0 to 1). Progress never goes backwards. */
export async function saveProgress(slug: string, progress: number) {
  const p = Math.min(1, Math.max(0, Number(progress) || 0));
  const [userId, articleId] = await Promise.all([getCurrentUserId(), articleIdOf(slug)]);
  if (!userId) return SIGN_IN;
  if (!articleId) return { ok: false };
  const finished = p >= 0.98 ? new Date() : null;
  await getDb()
    .insert(readingProgress)
    .values({ userId, articleId, progress: p, finishedAt: finished })
    .onConflictDoUpdate({
      target: [readingProgress.userId, readingProgress.articleId],
      set: {
        progress: sql`greatest(${readingProgress.progress}, excluded.progress)`,
        finishedAt: sql`coalesce(${readingProgress.finishedAt}, excluded.finished_at)`,
        updatedAt: new Date(),
      },
    });
  return { ok: true };
}

/** Save the reading look and/or layout. */
export async function savePreferences(input: { prefs?: StoredPrefs; layout?: StoredLayout }) {
  const userId = await getCurrentUserId();
  if (!userId) return SIGN_IN; // visitors keep their reading look in this browser only
  const set = { ...(input.prefs ? { prefs: input.prefs } : {}), ...(input.layout ? { layout: input.layout } : {}), updatedAt: new Date() };
  await getDb().insert(readingPreferences).values({ userId, ...set }).onConflictDoUpdate({ target: readingPreferences.userId, set });
  return { ok: true };
}

/** Is this Room in My Rooms? */
export async function isRoomFollowed(roomSlug: string) {
  const userId = await getCurrentUserId();
  if (!userId) return false;
  const [r] = await getDb()
    .select({ x: userRooms.roomId })
    .from(userRooms)
    .innerJoin(rooms, eq(rooms.id, userRooms.roomId))
    .where(and(eq(userRooms.userId, userId), eq(rooms.slug, roomSlug)))
    .limit(1);
  return !!r;
}

/** Add a Room to My Rooms, or take it out. */
export async function setRoomFollowed(roomSlug: string, on: boolean) {
  const userId = await getCurrentUserId();
  if (!userId) return SIGN_IN;
  const db = getDb();
  const [room] = await db.select({ id: rooms.id }).from(rooms).where(eq(rooms.slug, roomSlug)).limit(1);
  if (!room) return { ok: false };
  if (on) await db.insert(userRooms).values({ userId, roomId: room.id }).onConflictDoNothing();
  else await db.delete(userRooms).where(and(eq(userRooms.userId, userId), eq(userRooms.roomId, room.id)));
  return { ok: true };
}

/**
 * One-time move of what this browser saved before Phase 2 (saved stories and highlights in
 * localStorage) into the database. Unknown slugs are skipped.
 */
export async function importLocalData(input: { saved: string[]; highlights: Record<string, HighlightInput[]> }) {
  const userId = await getCurrentUserId();
  if (!userId) return SIGN_IN;
  const db = getDb();
  const slugs = [...new Set([...input.saved, ...Object.keys(input.highlights)])].slice(0, 500);
  if (!slugs.length) return { ok: true };
  const found = await db.select({ id: articles.id, slug: articles.slug }).from(articles).where(inArray(articles.slug, slugs));
  const idOf = new Map(found.map((a) => [a.slug, a.id]));
  const bm = input.saved.filter((s) => idOf.has(s)).map((s) => ({ userId, articleId: idOf.get(s)! }));
  if (bm.length) await db.insert(bookmarks).values(bm).onConflictDoNothing();
  const hl = Object.entries(input.highlights).flatMap(([slug, list]) => (idOf.has(slug) ? list.map((h) => ({ ...h, userId, articleId: idOf.get(slug)! })) : []));
  if (hl.length) await db.insert(highlights).values(hl).onConflictDoNothing();
  return { ok: true };
}
