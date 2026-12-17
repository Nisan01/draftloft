"use server";

import { getCurrentUserId } from "@/lib/auth/current-user";
import { markRead } from "@/lib/db/queries/engagement";

/** Mark every notification read (or only the given ones). */
export async function markNotificationsRead(ids?: string[]) {
  const userId = await getCurrentUserId();
  if (!userId) return { ok: false, signIn: true } as const;
  await markRead(userId, ids);
  return { ok: true } as const;
}
