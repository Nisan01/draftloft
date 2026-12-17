import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["reader", "writer", "admin"]);
export const articleStatus = pgEnum("article_status", ["draft", "scheduled", "published", "archived"]);
/** Reaction ids; labels live in lib/utils/constants.ts (REACTIONS). */
export const reactionKind = pgEnum("reaction_kind", ["insightful", "loved", "think", "inspiring", "learned"]);
export const notificationType = pgEnum("notification_type", ["comment", "reply", "reaction", "follow", "new_story"]);
