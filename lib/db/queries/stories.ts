/**
 * Phase 1 read queries. They return the same `Story` / `Article` shapes the UI already uses,
 * so Explore, Rooms and the reader did not need to change.
 *
 * Every page needs one database round trip (Neon over HTTP takes about 300 ms from the owner's
 * location), and results are cached for 60s under the "stories" tag (works in dev too).
 * Call revalidateTag("stories") after publishing.
 */
const cached = <A extends unknown[], R>(fn: (...a: A) => Promise<R>, key: string) =>
  unstable_cache(fn, ["stories", key], { revalidate: 60, tags: ["stories"] });
import { and, count, desc, eq, ne, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { articles, getDb, rooms, users } from "@/lib/db";
import type { Room, Story } from "@/components/explore/content";
import type { Article, Block } from "@/components/reader/article-data";
import { blocksToTiptap } from "@/lib/utils/tiptap-blocks";

export const storyColumns = {
  slug: articles.slug,
  title: articles.title,
  taste: articles.excerpt,
  author: users.name,
  room: rooms.name,
  minutes: articles.readTime,
  image: articles.coverImage,
};

export type Row = { slug: string; title: string; taste: string; author: string | null; room: string | null; minutes: number; image: string | null };

export const toStory = (r: Row): Story => ({
  slug: r.slug,
  title: r.title,
  taste: r.taste,
  author: r.author ?? "Anonymous",
  room: (r.room ?? "Lifestyle") as Room,
  minutes: r.minutes,
  image: r.image ?? undefined,
});

function published() {
  return getDb()
    .select(storyColumns)
    .from(articles)
    .innerJoin(users, eq(articles.authorId, users.id))
    .leftJoin(rooms, eq(articles.roomId, rooms.id));
}

/** Explore: featured story first, then the newest (18 fills the board in layouts.ts). One query. */
export const getExploreStories = cached(async (limit: number = 18) => {
  const rows = await published()
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.featured), desc(articles.publishedAt))
    .limit(limit);
  const stories = rows.map(toStory);
  const feature = stories.find((s) => s.image) ?? stories[0];
  return { stories, feature };
}, "explore");

/** One Room's stories (by Room slug). */
export const getRoomStories = cached(async (roomSlug: string, limit: number = 18) => {
  const rows = await published()
    .where(and(eq(articles.status, "published"), eq(rooms.slug, roomSlug)))
    .orderBy(desc(articles.featured), desc(articles.publishedAt))
    .limit(limit);
  return rows.map(toStory);
}, "room");

/** "Left on the board this week": the newest story from each Room, newest first, so the board mixes Rooms. */
export const getBoardStories = cached(async (limit: number = 8) => {
  const rows = await getDb()
    .selectDistinctOn([articles.roomId], { ...storyColumns, at: articles.publishedAt })
    .from(articles)
    .innerJoin(users, eq(articles.authorId, users.id))
    .leftJoin(rooms, eq(articles.roomId, rooms.id))
    .where(eq(articles.status, "published"))
    .orderBy(articles.roomId, desc(articles.publishedAt));
  return rows
    .sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0))
    .slice(0, limit)
    .map(toStory);
}, "board");

/** Published story counts per Room name. */
export const getRoomCounts = cached(async () => {
  const rows = await getDb()
    .select({ name: rooms.name, n: count(articles.id) })
    .from(rooms)
    .leftJoin(articles, and(eq(articles.roomId, rooms.id), eq(articles.status, "published")))
    .groupBy(rooms.name);
  return Object.fromEntries(rows.map((r) => [r.name, r.n])) as Record<Room, number>;
}, "counts");

/** A full article for the reader plus up to three more from its Room, fetched in parallel. */
export const getArticleForReader = cached(async (slug: string): Promise<{ article: Article; more: Story[] } | null> => {
  const db = getDb();
  const roomOf = db.select({ id: articles.roomId }).from(articles).where(eq(articles.slug, slug));
  const [[r], moreRows] = await Promise.all([
    db
      .select({ ...storyColumns, subtitle: articles.subtitle, content: articles.content, publishedAt: articles.publishedAt, roomCover: rooms.coverImage, authorUsername: users.username, authorImage: users.image })
      .from(articles)
      .innerJoin(users, eq(articles.authorId, users.id))
      .leftJoin(rooms, eq(articles.roomId, rooms.id))
      .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
      .limit(1),
    published()
      .where(and(eq(articles.status, "published"), sql`${articles.roomId} = (${roomOf})`, ne(articles.slug, slug)))
      .orderBy(desc(articles.publishedAt))
      .limit(3),
  ]);
  if (!r) return null;
  const blocks: Block[] = r.content?.blocks ?? [];
  // Under the title: the subtitle, else the excerpt unless it is only the opening lines copied
  // (stories written here with no subtitle store that), so an empty subtitle stays empty.
  const opening = blocks.find((b) => b.type === "p");
  const copied = !!r.taste && !!opening && "text" in opening && opening.text.startsWith(r.taste.slice(0, 200));
  const dek = r.subtitle?.trim() || (copied ? null : r.taste || null);
  const date = new Date(r.publishedAt ?? Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return {
    article: { ...toStory(r), image: r.image ?? r.roomCover ?? "", published: date, blocks, authorUsername: r.authorUsername, authorImage: r.authorImage, dek },
    more: moreRows.map(toStory),
  };
}, "article");

export type EditableStory = { slug: string; title: string; subtitle: string; room: Room | null; cover: string | null; doc: Record<string, unknown>; status: string };

/** A story for its own writer to edit in /write (not cached: it must show the latest save). */
export async function getArticleForEdit(slug: string, userId: string): Promise<EditableStory | null> {
  const [row] = await getDb()
    .select({ slug: articles.slug, title: articles.title, subtitle: articles.subtitle, excerpt: articles.excerpt, room: rooms.name, cover: articles.coverImage, content: articles.content, status: articles.status })
    .from(articles)
    .leftJoin(rooms, eq(articles.roomId, rooms.id))
    .where(and(eq(articles.slug, slug), eq(articles.authorId, userId)))
    .limit(1);
  if (!row) return null;
  const c = row.content;
  const doc = c && c.format === "tiptap" ? c.doc : blocksToTiptap(c?.blocks ?? []);
  return { slug: row.slug, title: row.title, subtitle: row.subtitle ?? "", room: (row.room as Room) ?? null, cover: row.cover, doc, status: row.status };
}
