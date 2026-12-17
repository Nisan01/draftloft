/** Public writer profiles (/writers/[username]). Not cached: follower counts and follow state change often. */
import { and, count, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { articles, rooms, users } from "@/utils/db/schema/schema";
import { followCounts, isFollowing } from "./engagement";
import { storyColumns, toStory } from "./stories";

export async function getWriterProfile(username: string, viewerId: string | null) {
  const db = getDb();
  const [u] = await db
    .select({ id: users.id, name: users.name, username: users.username, bio: users.bio, image: users.image, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.username, username.toLowerCase()))
    .limit(1);
  if (!u) return null;
  const published = and(eq(articles.authorId, u.id), eq(articles.status, "published"));
  const [stories, [total], counts, following] = await Promise.all([
    db
      .select(storyColumns)
      .from(articles)
      .innerJoin(users, eq(users.id, articles.authorId))
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(published)
      .orderBy(desc(articles.publishedAt))
      .limit(30),
    db.select({ n: count() }).from(articles).where(published),
    followCounts(u.id),
    isFollowing(viewerId, u.id),
  ]);
  return {
    writer: { id: u.id, name: u.name ?? u.username ?? "Writer", username: u.username!, bio: u.bio ?? "", image: u.image, joined: u.createdAt.toISOString() },
    stories: stories.map(toStory),
    storyCount: total?.n ?? 0,
    ...counts,
    viewerFollows: following,
    isSelf: viewerId === u.id,
  };
}
