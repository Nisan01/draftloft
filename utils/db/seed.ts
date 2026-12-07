/**
 * Seeds Neon with the Rooms and dummy stories the UI already shows, so the site looks the same
 * once it reads from the database. Safe to run again: everything upserts on its slug.
 *   npm run db:seed
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { getDb, rooms, users, articles } from "@/lib/db";
import { ROOMS, ROOM_LINES, STORIES, roomCover, roomSlug, storiesFor, type Story } from "@/components/explore/content";
import { getArticle } from "@/components/reader/article-data";
import { toSlug as slugify } from "@/lib/utils/slug";

async function main() {
  const db = getDb();

  // Rooms
  const roomRows = await db
    .insert(rooms)
    .values(
      ROOMS.map((r, i) => ({
        slug: roomSlug(r.name),
        name: r.name,
        description: ROOM_LINES[r.name],
        color: r.color,
        coverImage: roomCover(r.name),
        sortOrder: i,
      })),
    )
    .onConflictDoUpdate({
      target: rooms.slug,
      set: { name: sql`excluded.name`, description: sql`excluded.description`, color: sql`excluded.color`, coverImage: sql`excluded.cover_image`, sortOrder: sql`excluded.sort_order` },
    })
    .returning({ id: rooms.id, name: rooms.name });
  const roomId = new Map(roomRows.map((r) => [r.name, r.id]));

  // Every story the site links to, de-duplicated by slug
  const all = new Map<string, Story>();
  for (const s of STORIES) all.set(s.slug, s);
  for (const r of ROOMS) for (const s of storiesFor(r.name)) if (!all.has(s.slug)) all.set(s.slug, s);
  const stories = [...all.values()];

  // Writers (one per author name)
  const names = [...new Set(stories.map((s) => s.author))];
  const userRows = await db
    .insert(users)
    .values(names.map((name) => ({ name, username: slugify(name), email: `${slugify(name)}@seed.draftloft.local`, role: "writer" as const })))
    .onConflictDoUpdate({ target: users.username, set: { name: sql`excluded.name`, role: sql`excluded.role` } })
    .returning({ id: users.id, name: users.name });
  const userId = new Map(userRows.map((u) => [u.name!, u.id]));

  // Articles
  const rows = stories.map((s) => {
    const a = getArticle(s.slug)!;
    const plainText = a.blocks.map((b) => ("text" in b ? b.text : b.caption)).join("\n\n");
    return {
      authorId: userId.get(s.author)!,
      roomId: roomId.get(s.room)!,
      slug: s.slug,
      title: s.title,
      excerpt: s.taste,
      coverImage: s.image ?? null, // stories without a photo stay text-only cards
      content: { format: "blocks" as const, blocks: a.blocks },
      plainText,
      status: "published" as const,
      featured: s.slug === "salt-roads",
      readTime: s.minutes,
      wordCount: plainText.split(/\s+/).length,
      publishedAt: new Date(`${a.published} 09:00 UTC`),
    };
  });
  for (let i = 0; i < rows.length; i += 50) {
    await db
      .insert(articles)
      .values(rows.slice(i, i + 50))
      .onConflictDoUpdate({
        target: articles.slug,
        set: {
          authorId: sql`excluded.author_id`, roomId: sql`excluded.room_id`, title: sql`excluded.title`, excerpt: sql`excluded.excerpt`,
          coverImage: sql`excluded.cover_image`, content: sql`excluded.content`, plainText: sql`excluded.plain_text`,
          status: sql`excluded.status`, featured: sql`excluded.featured`, readTime: sql`excluded.read_time`,
          wordCount: sql`excluded.word_count`, publishedAt: sql`excluded.published_at`,
        },
      });
  }

  console.log(`Seeded ${roomRows.length} rooms, ${userRows.length} writers, ${rows.length} articles.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
