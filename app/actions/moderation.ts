"use server";

import { auth } from "@/auth";
import { canModerate } from "@/lib/auth/roles";

export async function resolveReport(_reportId: string, _action: "dismiss" | "remove") {
  void _reportId;
  void _action;
  const session = await auth();
  if (!canModerate(session?.user?.role)) {
    throw new Error("Forbidden");
  }

  return { ok: true };
}
