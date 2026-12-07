"use server";

import { and, eq, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { auth } from "@/auth";
import { articles, getDb, rooms, users } from "@/lib/db";
import { estimateReadTime } from "@/lib/utils/reading-time";
import { toSlug } from "@/lib/utils/slug";
import { blocksToPlainText, tiptapToBlocks } from "@/lib/utils/tiptap-blocks";

export type PublishInput = {
  title: string;
  subtitle: string;
  room: string; // Room name, e.g. "Travel"
  cover: string | null;
  doc: Record<string, unknown>;
};

export type PublishResult = { ok: true; slug: string } | { ok: false; error: string };

/** Until NextAuth is wired, stories are published by one demo account. */
const DEMO = { username: "demo-writer", name: "You", email: "demo@draftloft.local" };

async function currentUserId() {
  const session = await auth();
  if (session?.user?.id) return session.user.id;
  const [u] = await getDb()
    .insert(users)
    .values({ ...DEMO, role: "reader" })
    .onConflictDoUpdate({ target: users.username, set: { name: sql`${users.name}` } })
    .returning({ id: users.id });
  return u.id;
}

/** Database errors quote every parameter (whole images); keep only the useful lines. */
function logShort(e: unknown) {
  const err = e as { message?: string; cause?: { message?: string; code?: string; detail?: string } };
  const msg = String(err?.message ?? e).split("\n")[0].replace(/data:image\/[^,]+,[A-Za-z0-9+/=]+/g, "[image]").slice(0, 300);
  console.error("[publishArticle]", msg, "| cause:", err?.cause?.code ?? "", err?.cause?.message ?? "", err?.cause?.detail ?? "");
}

export async function publishArticle(input: PublishInput): Promise<PublishResult> {
  try {
    return await publish(input);
  } catch (e) {
    logShort(e);
    return { ok: false, error: "Could not publish right now. Your draft is still saved on this device." };
  }
}

async function publish(input: PublishInput): Promise<PublishResult> {
  const title = input.title.trim();
  if (title.length < 4) return { ok: false, error: "Give your story a title of at least four letters." };

  const blocks = tiptapToBlocks(input.doc);
  const plainText = blocks.filter((b) => b.type !== "img").map((b) => ("text" in b ? b.text : "")).join(" ");
  if (!plainText.trim()) return { ok: false, error: "Add a few lines before publishing." };

  const db = getDb();
  const [room] = await db.select({ id: rooms.id }).from(rooms).where(eq(rooms.name, input.room)).limit(1);
  if (!room) return { ok: false, error: "Pick a Room so readers can find your story." };

  const authorId = await currentUserId();
  const base = toSlug(title).slice(0, 70) || "story";
  const slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;
  const firstParagraph = blocks.find((b) => b.type === "p");
  const excerpt = (input.subtitle.trim() || (firstParagraph && "text" in firstParagraph ? firstParagraph.text : "")).slice(0, 220);

  await db.insert(articles).values({
    authorId,
    roomId: room.id,
    slug,
    title,
    subtitle: input.subtitle.trim() || null,
    excerpt,
    coverImage: input.cover,
    content: { format: "tiptap", doc: input.doc, blocks },
    plainText: blocksToPlainText(blocks),
    status: "published",
    readTime: estimateReadTime(plainText),
    wordCount: plainText.split(/\s+/).filter(Boolean).length,
    publishedAt: new Date(),
  });

  // First publication upgrades a reader to writer.
  await db.update(users).set({ role: "writer" }).where(and(eq(users.id, authorId), eq(users.role, "reader")));

  updateTag("stories"); // the writer sees their story on Explore and its Room right away
  return { ok: true, slug };
}
