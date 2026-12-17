import { getCurrentUserId } from "@/lib/auth/current-user";
import { countUnread } from "@/lib/db/queries/engagement";

export const dynamic = "force-dynamic";

/** Unread notification count for the header dot (0 for visitors). */
export async function GET() {
  const userId = await getCurrentUserId();
  const n = userId ? await countUnread(userId).catch(() => 0) : 0;
  return Response.json({ n }, { headers: { "Cache-Control": "private, no-store" } });
}
