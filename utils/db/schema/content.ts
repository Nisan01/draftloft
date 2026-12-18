/** Phase 1 content: Rooms, articles and tags. */
import { boolean, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp } from "drizzle-orm/pg-core";
import { articleStatus } from "./enums";
import { users } from "./auth";

export type ContentBlock = { type: "p" | "h2" | "quote"; text: string } | { type: "img"; src: string; caption: string; size?: "s" | "m" | "l" };

/**
 * Article body. "blocks" is what the reader renders (seeded stories). Stories from the writer
 * keep their Tiptap JSON in `doc` (for editing later) plus `blocks` made from it for the reader.
 */
export type ArticleContent =
  | { format: "blocks"; blocks: ContentBlock[] }
  | { format: "tiptap"; doc: Record<string, unknown>; blocks: ContentBlock[] };

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  color: text("color").notNull(),
  coverImage: text("cover_image"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roomId: integer("room_id").references(() => rooms.id, { onDelete: "set null" }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull().default(""),
    subtitle: text("subtitle"),
    excerpt: text("excerpt").notNull().default(""),
    coverImage: text("cover_image"),
    content: jsonb("content").$type<ArticleContent>(),
    plainText: text("plain_text").notNull().default(""), // for search
    status: articleStatus("status").notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    readTime: integer("read_time").notNull().default(1),
    wordCount: integer("word_count").notNull().default(0),
    publishedAt: timestamp("published_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (t) => [
    index("articles_status_published_idx").on(t.status, t.publishedAt),
    index("articles_room_idx").on(t.roomId),
    index("articles_author_idx").on(t.authorId),
  ],
);

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const articleTags = pgTable(
  "article_tags",
  {
    articleId: text("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
    tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.tagId] })],
);
