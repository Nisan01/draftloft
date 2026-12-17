/**
 * Phase 4: reads for the admin panel. Callers must already have checked the admin role
 * (app/admin/layout.tsx does for pages, requireAdmin() in app/actions/admin.ts for actions).
 * Never cached: admins act on what they see.
 */
import { and, count, desc, eq, gte, ilike, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "@/lib/db";
import { articles, comments, reactions, reports, rooms, users } from "@/utils/db/schema/schema";

const n = (r: { n: number }[] | undefined) => Number(r?.[0]?.n ?? 0);

export async function getOverview() {
  const db = getDb();
  const week = new Date(Date.now() - 7 * 86400_000);
  const c = () => ({ n: count() });
  const [usersAll, writers, admins, usersWeek, storiesAll, storiesWeek, respAll, respWeek, reactAll, openReports] = await Promise.all([
    db.select(c()).from(users),
    db.select(c()).from(users).where(eq(users.role, "writer")),
    db.select(c()).from(users).where(eq(users.role, "admin")),
    db.select(c()).from(users).where(gte(users.createdAt, week)),
    db.select(c()).from(articles).where(eq(articles.status, "published")),
    db.select(c()).from(articles).where(and(eq(articles.status, "published"), gte(articles.publishedAt, week))),
    db.select(c()).from(comments).where(isNull(comments.deletedAt)),
    db.select(c()).from(comments).where(and(isNull(comments.deletedAt), gte(comments.createdAt, week))),
    db.select(c()).from(reactions),
    db.select({ n: sql<number>`count(distinct ${reports.commentId})::int` }).from(reports).where(isNull(reports.resolvedAt)),
  ]);
  return {
    users: n(usersAll),
    writers: n(writers),
    admins: n(admins),
    usersWeek: n(usersWeek),
    stories: n(storiesAll),
    storiesWeek: n(storiesWeek),
    responses: n(respAll),
    responsesWeek: n(respWeek),
    reactions: n(reactAll),
    openReports: n(openReports),
  };
}

export type ReportGroup = Awaited<ReturnType<typeof getReportGroups>>[number];

/**
 * Reports grouped by the response they are about (one card per response, however many readers
 * flagged it). `open` = not resolved yet; otherwise the most recently resolved.
 */
export async function getReportGroups(state: "open" | "resolved", limit = 50) {
  const db = getDb();
  const author = alias(users, "author");
  const resolver = alias(users, "resolver");
  const rows = await db
    .select({
      commentId: comments.id,
      body: comments.body,
      commentAt: comments.createdAt,
      removed: isNotNull(comments.deletedAt).mapWith(Boolean),
      authorName: author.name,
      authorUsername: author.username,
      slug: articles.slug,
      title: articles.title,
      reports: sql<number>`count(*)::int`,
      reasons: sql<string[]>`array_remove(array_agg(distinct nullif(${reports.reason}, '')), null)`,
      lastReported: sql<Date>`max(${reports.createdAt})`.mapWith((v) => new Date(v)),
      resolution: sql<string | null>`max(${reports.resolution})`,
      resolvedAt: sql<Date | null>`max(${reports.resolvedAt})`.mapWith((v) => (v ? new Date(v) : null)),
      resolvedBy: sql<string | null>`max(${resolver.name})`,
    })
    .from(reports)
    .innerJoin(comments, eq(comments.id, reports.commentId))
    .innerJoin(author, eq(author.id, comments.userId))
    .innerJoin(articles, eq(articles.id, comments.articleId))
    .leftJoin(resolver, eq(resolver.id, reports.resolvedBy))
    .where(state === "open" ? isNull(reports.resolvedAt) : isNotNull(reports.resolvedAt))
    .groupBy(comments.id, author.id, articles.id)
    .orderBy(state === "open" ? desc(sql`count(*)`) : desc(sql`max(${reports.resolvedAt})`), desc(sql`max(${reports.createdAt})`))
    .limit(limit);
  return rows.map((r) => ({ ...r, commentAt: r.commentAt.toISOString(), lastReported: r.lastReported.toISOString(), resolvedAt: r.resolvedAt?.toISOString() ?? null }));
}

export type AdminUser = Awaited<ReturnType<typeof getUsers>>["rows"][number];
const PAGE = 40;

export async function getUsers({ q = "", role = "", page = 1 }: { q?: string; role?: string; page?: number }) {
  const db = getDb();
  const where: SQL[] = [];
  const term = q.trim();
  if (term) where.push(or(ilike(users.name, `%${term}%`), ilike(users.username, `%${term}%`), ilike(users.email, `%${term}%`))!);
  if (role === "reader" || role === "writer" || role === "admin") where.push(eq(users.role, role));
  const cond = where.length ? and(...where) : undefined;
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
        email: users.email,
        image: users.image,
        role: users.role,
        createdAt: users.createdAt,
        stories: sql<number>`(select count(*)::int from ${articles} where ${articles.authorId} = ${users.id} and ${articles.status} = 'published')`,
        responses: sql<number>`(select count(*)::int from ${comments} where ${comments.userId} = ${users.id} and ${comments.deletedAt} is null)`,
        canSignIn: sql<boolean>`exists(select 1 from accounts a where a."userId" = ${users.id})`,
      })
      .from(users)
      .where(cond)
      .orderBy(desc(users.createdAt))
      .limit(PAGE)
      .offset((Math.max(1, page) - 1) * PAGE),
    db.select({ n: count() }).from(users).where(cond),
  ]);
  return { rows: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })), total: total?.n ?? 0, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PAGE)) };
}

export type AdminStory = Awaited<ReturnType<typeof getStories>>["rows"][number];

export async function getStories({ q = "", show = "published", page = 1 }: { q?: string; show?: string; page?: number }) {
  const db = getDb();
  const where: SQL[] = [];
  const term = q.trim();
  if (term) where.push(or(ilike(articles.title, `%${term}%`), ilike(users.name, `%${term}%`), ilike(users.username, `%${term}%`))!);
  if (show === "featured") where.push(eq(articles.status, "published"), eq(articles.featured, true));
  else if (show === "archived") where.push(eq(articles.status, "archived"));
  else where.push(eq(articles.status, "published"));
  const cond = and(...where);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        status: articles.status,
        featured: articles.featured,
        publishedAt: articles.publishedAt,
        author: users.name,
        authorUsername: users.username,
        room: rooms.name,
        responses: sql<number>`(select count(*)::int from ${comments} where ${comments.articleId} = ${articles.id} and ${comments.deletedAt} is null)`,
        reactions: sql<number>`(select count(*)::int from ${reactions} where ${reactions.articleId} = ${articles.id})`,
      })
      .from(articles)
      .innerJoin(users, eq(users.id, articles.authorId))
      .leftJoin(rooms, eq(rooms.id, articles.roomId))
      .where(cond)
      .orderBy(desc(articles.featured), desc(articles.publishedAt))
      .limit(PAGE)
      .offset((Math.max(1, page) - 1) * PAGE),
    db.select({ n: count() }).from(articles).innerJoin(users, eq(users.id, articles.authorId)).where(cond),
  ]);
  return { rows: rows.map((r) => ({ ...r, publishedAt: r.publishedAt?.toISOString() ?? null })), total: total?.n ?? 0, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PAGE)) };
}
