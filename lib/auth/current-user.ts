import { sql } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { users } from "@/utils/db/schema/schema";

/** Until NextAuth is wired, everyone acts as this one demo account. */
const DEMO = { username: "demo-writer", name: "You", email: "demo@draftloft.local" };
let demoId: string | undefined;

/** The signed-in user's id, or the demo account's id (created on first use). */
export async function getCurrentUserId(): Promise<string> {
  const session = await auth();
  if (session?.user?.id) return session.user.id;
  if (demoId) return demoId;
  const [u] = await getDb()
    .insert(users)
    .values({ ...DEMO, role: "reader" })
    .onConflictDoUpdate({ target: users.username, set: { name: sql`${users.name}` } })
    .returning({ id: users.id });
  return (demoId = u.id);
}
