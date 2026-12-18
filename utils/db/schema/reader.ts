/**
 * Phase 2: each reader's own data. Every row belongs to one user and (mostly) one article,
 * and is removed automatically when that user or article is deleted.
 */
import { index, integer, jsonb, pgTable, primaryKey, real, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { articles, rooms } from "./content";

const userId = () => text("user_id").notNull().references(() => users.id, { onDelete: "cascade" });
const articleId = () => text("article_id").notNull().references(() => articles.id, { onDelete: "cascade" });

/** Saved stories. One row = "this user saved this story". */
export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: userId(),
    articleId: articleId(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.articleId] }), index("bookmarks_user_idx").on(t.userId, t.createdAt)],
);

/** Highlights: which paragraph (block), from which letter to which letter, and the colour. */
export const highlights = pgTable(
  "highlights",
  {
    id: text("id").primaryKey(), // made in the browser, so the reader can edit it before the save finishes
    userId: userId(),
    articleId: articleId(),
    block: integer("block").notNull(),
    start: integer("start").notNull(),
    end: integer("end").notNull(),
    color: text("color").notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("highlights_user_article_idx").on(t.userId, t.articleId)],
);

/** How far a user has read a story (0 to 1). Feeds Continue reading and Reading history. */
export const readingProgress = pgTable(
  "reading_progress",
  {
    userId: userId(),
    articleId: articleId(),
    progress: real("progress").notNull().default(0),
    finishedAt: timestamp("finished_at", { mode: "date" }),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.articleId] }), index("progress_user_idx").on(t.userId, t.updatedAt)],
);

export type StoredPrefs = { palette: string; size: string; font: string; texture: string; grain?: string };
export type StoredLayout = { align: string; width: string; leading: string; images: string };

/** One row per user: their reading look (colour, size, typeface, texture) and page layout. */
export const readingPreferences = pgTable("reading_preferences", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  prefs: jsonb("prefs").$type<StoredPrefs>(),
  layout: jsonb("layout").$type<StoredLayout>(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

/** My Rooms. One row = "this user follows this Room". */
export const userRooms = pgTable(
  "user_rooms",
  {
    userId: userId(),
    roomId: integer("room_id").notNull().references(() => rooms.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roomId] })],
);
