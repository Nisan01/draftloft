"use server";
/**
 * Phase 4: admin actions. Every one checks the admin role on the server first: hiding a button
 * is never the protection.
 */
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { articles, comments, reports, users } from "@/utils/db/schema/schema";

type Result = { ok: true } | { ok: false; error: string };
const FORBIDDEN: Result = { ok: false, error: "Only admins can do this." };

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === "admin" ? session.user : null;
}

/** Close every open report about one response: keep it ("dismiss") or remove it ("remove"). */
export async function resolveReports(commentId: string, action: "dismiss" | "remove"): Promise<Result> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  if (action !== "dismiss" && action !== "remove") return { ok: false, error: "Unknown action." };
  const db = getDb();
  if (action === "remove") await db.update(comments).set({ deletedAt: new Date() }).where(and(eq(comments.id, commentId), isNull(comments.deletedAt)));
  await db
    .update(reports)
    .set({ resolvedAt: new Date(), resolution: action === "remove" ? "removed" : "dismissed", resolvedBy: admin.id })
    .where(and(eq(reports.commentId, commentId), isNull(reports.resolvedAt)));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Change someone's role. Admins cannot take admin away from themselves (someone must stay admin). */
export async function setUserRole(userId: string, role: "reader" | "writer" | "admin"): Promise<Result> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  if (!["reader", "writer", "admin"].includes(role)) return { ok: false, error: "Unknown role." };
  if (userId === admin.id && role !== "admin") return { ok: false, error: "You cannot remove your own admin role. Ask another admin." };
  const [u] = await getDb().update(users).set({ role }).where(eq(users.id, userId)).returning({ id: users.id });
  if (!u) return { ok: false, error: "That account no longer exists." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Feature a story on Explore (featured stories come first) or take it off. */
export async function setStoryFeatured(articleId: string, featured: boolean): Promise<Result> {
  if (!(await requireAdmin())) return FORBIDDEN;
  const [a] = await getDb()
    .update(articles)
    .set({ featured: !!featured })
    .where(and(eq(articles.id, articleId), eq(articles.status, "published")))
    .returning({ id: articles.id });
  if (!a) return { ok: false, error: "Only published stories can be featured." };
  updateTag("stories");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/**
 * Take a story off the site ("archived": hidden from Explore, Rooms, profiles and its link) or put
 * it back. Nothing is deleted, so a mistake is one click to undo.
 */
export async function setStoryArchived(articleId: string, archived: boolean): Promise<Result> {
  if (!(await requireAdmin())) return FORBIDDEN;
  const [a] = await getDb()
    .update(articles)
    .set(archived ? { status: "archived", featured: false } : { status: "published" })
    .where(and(eq(articles.id, articleId), eq(articles.status, archived ? "published" : "archived")))
    .returning({ slug: articles.slug });
  if (!a) return { ok: false, error: "That story already changed. Refresh the list." };
  updateTag("stories");
  revalidatePath(`/articles/${a.slug}`);
  revalidatePath("/admin", "layout");
  return { ok: true };
}
