"use server";

import { auth } from "@/auth";

export async function markNotificationsRead() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return { ok: true };
}
