"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { auth } from "@/auth";
import { getCurrentUserId } from "@/lib/auth/current-user";
import { articles, getDb, rooms, users } from "@/lib/db";
import { isStoredUrl } from "@/lib/storage/s3";
import { estimateReadTime } from "@/lib/utils/reading-time";
import { toSlug } from "@/lib/utils/slug";
import { blocksToPlainText, tiptapToBlocks } from "@/lib/utils/tiptap-blocks";
import { notifyFollowersOfStory } from "@/lib/db/queries/engagement";

export type PublishInput = {
  title: string;
  subtitle: string;
  room: string; // Room name, e.g. "Travel"
  cover: string | null;
  doc: Record<string, unknown>;
};

export type PublishResult = { ok: true; slug: string } | { ok: false; error: string };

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

/** Checks a story and turns it into the columns both publishing and updating write. */
async function prepare(input: PublishInput) {
  const title = input.title.trim();
  if (title.length < 4) return { error: "Give your story a title of at least four letters." } as const;

  const blocks = tiptapToBlocks(input.doc);

  // Images live in object storage; a story only carries their URLs.
  const images = [input.cover, ...blocks.map((b) => (b.type === "img" ? b.src : null))].filter((s): s is string => !!s);
  if (images.some((src) => !isStoredUrl(src))) return { error: "Some images did not finish uploading. Add them again and publish." } as const;
  const plainText = blocks.filter((b) => b.type !== "img").map((b) => ("text" in b ? b.text : "")).join(" ");
  if (!plainText.trim()) return { error: "Add a few lines before publishing." } as const;

  const [room] = await getDb().select({ id: rooms.id }).from(rooms).where(eq(rooms.name, input.room)).limit(1);
  if (!room) return { error: "Pick a Room so readers can find your story." } as const;

  const firstParagraph = blocks.find((b) => b.type === "p");
  const excerpt = (input.subtitle.trim() || (firstParagraph && "text" in firstParagraph ? firstParagraph.text : "")).slice(0, 220);
  return {
    title,
    values: {
      roomId: room.id,
      title,
      subtitle: input.subtitle.trim() || null,
      excerpt,
      coverImage: input.cover,
      content: { format: "tiptap" as const, doc: input.doc, blocks },
      plainText: blocksToPlainText(blocks),
      readTime: estimateReadTime(plainText),
      wordCount: plainText.split(/\s+/).filter(Boolean).length,
    },
  };
}

async function publish(input: PublishInput): Promise<PublishResult> {
  const prepared = await prepare(input);
  if ("error" in prepared) return { ok: false, error: prepared.error! };

  const db = getDb();
  const authorId = await getCurrentUserId();
  if (!authorId) return { ok: false, error: "Sign in to publish your story. Your draft is still saved on this device." };
  const base = toSlug(prepared.title).slice(0, 70) || "story";
  const slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;

  const [created] = await db
    .insert(articles)
    .values({ ...prepared.values, authorId, slug, status: "published", publishedAt: new Date() })
    .returning({ id: articles.id });

  // First publication upgrades a reader to writer.
  await db.update(users).set({ role: "writer" }).where(and(eq(users.id, authorId), eq(users.role, "reader")));

  // Followers of this writer hear about the new story.
  await notifyFollowersOfStory(authorId, created.id);

  updateTag("stories"); // the writer sees their story on Explore and its Room right away
  return { ok: true, slug };
}

/** Saves changes to a story its writer already has. A draft is published by this; a published story keeps its date and address. */
export async function updateArticle(slug: string, input: PublishInput): Promise<PublishResult> {
  try {
    const authorId = await getCurrentUserId();
    if (!authorId) return { ok: false, error: "Sign in to save your story." };
    const db = getDb();
    const [story] = await db.select({ id: articles.id, status: articles.status, publishedAt: articles.publishedAt }).from(articles).where(and(eq(articles.slug, slug), eq(articles.authorId, authorId))).limit(1);
    if (!story) return { ok: false, error: "This story could not be found in your writing." };
    const prepared = await prepare(input);
    if ("error" in prepared) return { ok: false, error: prepared.error! };
    const firstTime = story.status !== "published" && !story.publishedAt;
    await db
      .update(articles)
      .set({ ...prepared.values, updatedAt: new Date(), ...(story.status === "draft" ? { status: "published" as const, publishedAt: story.publishedAt ?? new Date() } : {}) })
      .where(eq(articles.id, story.id));
    if (firstTime) await notifyFollowersOfStory(authorId, story.id);
    updateTag("stories");
    revalidatePath("/account");
    return { ok: true, slug };
  } catch (e) {
    logShort(e);
    return { ok: false, error: "Could not save your changes right now. Try again in a moment." };
  }
}

/** Deletes a story for good, with its responses, reactions and saves. Its writer or an admin can do this. */
export async function deleteArticle(slug: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return { ok: false, error: "Sign in to delete your story." };
    const isAdmin = session.user.role === "admin";
    const db = getDb();
    const gone = await db
      .delete(articles)
      .where(isAdmin ? eq(articles.slug, slug) : and(eq(articles.slug, slug), eq(articles.authorId, userId)))
      .returning({ id: articles.id });
    if (!gone.length) return { ok: false, error: "This story could not be found in your writing." };
    updateTag("stories");
    revalidatePath("/account");
    return { ok: true };
  } catch (e) {
    logShort(e);
    return { ok: false, error: "Could not delete the story right now. Try again in a moment." };
  }
}
