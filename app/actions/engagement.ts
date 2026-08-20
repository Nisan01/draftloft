"use server";

import { auth } from "@/auth";
import { reactionLabels } from "@/lib/utils/constants";

export async function reactToArticle(_articleId: string, reaction: string) {
  void _articleId;
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  if (!reactionLabels.includes(reaction as (typeof reactionLabels)[number])) {
    throw new Error("Invalid reaction");
  }

  return { ok: true };
}

export async function bookmarkArticle(_articleId: string) {
  void _articleId;
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return { ok: true };
}
