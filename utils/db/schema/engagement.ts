/**
 * Phase 3: engagement. Comments (one level of replies), reactions, following writers,
 * notifications, and reports readers send about comments (handled in the admin phase).
 */
import { type AnyPgColumn, index, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { notificationType, reactionKind } from "./enums";
import { users } from "./auth";
import { articles } from "./content";

/** Responses to a story. `parentId` set = a reply to another response (one level only). */
export const comments = pgTable(
  "comments",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    articleId: text("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id").references((): AnyPgColumn => comments.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    // Removed responses that still have replies keep their row so the thread reads correctly.
    deletedAt: timestamp("deleted_at", { mode: "date" }),
  },
  (t) => [index("comments_article_idx").on(t.articleId, t.createdAt), index("comments_user_idx").on(t.userId, t.createdAt)],
);

/** One row = "this reader gave this story this reaction". A reader may give several kinds. */
export const reactions = pgTable(
  "reactions",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    articleId: text("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
    kind: reactionKind("kind").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.articleId, t.kind] }), index("reactions_article_idx").on(t.articleId)],
);

/** One row = "follower follows writer". */
export const follows = pgTable(
  "follows",
  {
    followerId: text("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    writerId: text("writer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.followerId, t.writerId] }), index("follows_writer_idx").on(t.writerId)],
);

/** Something that happened that a user should know about. `userId` is who it is for. */
export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    actorId: text("actor_id").references(() => users.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    articleId: text("article_id").references(() => articles.id, { onDelete: "cascade" }),
    commentId: text("comment_id").references(() => comments.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    readAt: timestamp("read_at", { mode: "date" }),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.createdAt)],
);

/** A reader flags a response. Admins resolve these in the admin phase. */
export const reports = pgTable(
  "reports",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    reporterId: text("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    commentId: text("comment_id").notNull().references(() => comments.id, { onDelete: "cascade" }),
    reason: text("reason").notNull().default(""),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { mode: "date" }),
    resolution: text("resolution"), // "dismissed" | "removed"
    resolvedBy: text("resolved_by").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [uniqueIndex("reports_reporter_comment_idx").on(t.reporterId, t.commentId), index("reports_open_idx").on(t.resolvedAt, t.createdAt)],
);
