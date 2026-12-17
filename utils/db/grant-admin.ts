/**
 * Make an existing account an admin (the first admin has to be made here; after that, admins
 * can change roles in /admin/users). The person must have signed in once so the account exists.
 *
 *   npm run admin:grant -- <username or email>
 */
import "dotenv/config";
import { eq, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/utils/db/schema/schema";

async function main() {
  const who = process.argv[2]?.trim().replace(/^@/, "");
  if (!who) {
    console.error("Usage: npm run admin:grant -- <username or email>");
    process.exit(1);
  }
  const db = getDb();
  const match = or(eq(users.username, who.toLowerCase()), eq(users.email, who));
  const [u] = await db.select({ id: users.id, name: users.name, username: users.username, role: users.role }).from(users).where(match).limit(1);
  if (!u) {
    console.error(`No account found for "${who}". Sign in on the site once, then run this again.`);
    process.exit(1);
  }
  if (u.role === "admin") return console.log(`@${u.username} is already an admin.`);
  await db.update(users).set({ role: "admin" }).where(eq(users.id, u.id));
  console.log(`@${u.username} (${u.name ?? "no name"}) is now an admin. Open /admin.`);
}

main().catch((e) => {
  console.error(String(e?.message ?? e).split("\n")[0]);
  process.exit(1);
});
