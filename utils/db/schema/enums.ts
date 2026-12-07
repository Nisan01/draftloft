import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["reader", "writer", "admin"]);
export const articleStatus = pgEnum("article_status", ["draft", "scheduled", "published", "archived"]);
