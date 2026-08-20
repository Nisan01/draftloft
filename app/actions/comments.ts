"use server";

import { auth } from "@/auth";
import { validateCommentBody } from "@/lib/validations/comment";

export async function createComment(_articleId: string, body: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  if (!validateCommentBody(body)) {
    throw new Error("Invalid comment");
  }

  return { ok: true };
}
