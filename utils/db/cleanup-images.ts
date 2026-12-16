/**
 * Deletes story images in the bucket that no story uses any more: images added to a draft and
 * then removed, drafts that were never published, failed publishes.
 *
 *   npm run storage:cleanup                       dry run: lists what would be deleted
 *   npm run storage:cleanup -- --apply            deletes them
 *   npm run storage:cleanup -- --days=30 --apply  change the grace period (default 14 days)
 *
 * Drafts live only in the writer's browser, so the database cannot see images in a draft that
 * is still being written. Only images older than the grace period are deleted: a draft left
 * untouched for longer than that loses its images (the writer adds them again).
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { articles, getDb, rooms, users } from "@/lib/db";
import { deleteObjects, listObjects, publicBase } from "@/lib/storage/s3";

const APPLY = process.argv.includes("--apply");
const DAYS = Number(process.argv.find((a) => a.startsWith("--days="))?.split("=")[1] ?? 14);
const PREFIX = "articles/";

async function main() {
  if (!Number.isFinite(DAYS) || DAYS < 1) throw new Error("--days must be 1 or more");
  const db = getDb();
  const base = `${publicBase()}/`;

  // Every bucket key mentioned anywhere a stored image URL can live.
  const texts = [
    ...(await db.select({ t: sql<string>`coalesce(${articles.coverImage}, '') || ' ' || coalesce(${articles.content}::text, '')` }).from(articles)),
    ...(await db.select({ t: sql<string>`coalesce(${rooms.coverImage}, '')` }).from(rooms)),
    ...(await db.select({ t: sql<string>`coalesce(${users.image}, '')` }).from(users)),
  ].map((r) => r.t);
  // Safety: an empty result means a wrong database or a failed read, never "nothing is used".
  if (!texts.length) throw new Error("No rows read from the database; refusing to delete anything.");

  const used = new Set<string>();
  const esc = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${esc}([^"'\\s)]+)`, "g");
  for (const t of texts) for (const m of t.matchAll(re)) used.add(m[1]);

  const objects = await listObjects(PREFIX);
  const cutoff = Date.now() - DAYS * 86_400_000;
  const unused = objects.filter((o) => !used.has(o.key));
  const old = unused.filter((o) => o.modified.getTime() < cutoff);
  const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`;

  console.log(`${objects.length} images in the bucket, ${used.size} used by stories, ${unused.length} unused (${unused.length - old.length} newer than ${DAYS} days, kept)`);
  for (const o of old) console.log(`  ${o.key}  ${kb(o.size)}  ${o.modified.toISOString().slice(0, 10)}`);
  const total = old.reduce((s, o) => s + o.size, 0);

  if (!old.length) return console.log("Nothing to delete.");
  if (!APPLY) return console.log(`Would delete ${old.length} image(s), ${kb(total)}. Add --apply to delete.`);
  const n = await deleteObjects(old.map((o) => o.key));
  console.log(`Deleted ${n} image(s), ${kb(total)}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
