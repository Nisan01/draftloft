/**
 * Auth.js database adapter for our Drizzle tables (utils/db/schema/auth.ts).
 *
 * Written here instead of using @auth/drizzle-adapter: that package imports a name
 * (`BaseSQLiteDatabase`) that Drizzle 1.0 no longer exports, which breaks the Next.js build.
 * Same behaviour as its Postgres adapter, limited to what Google/GitHub sign-in uses.
 */
import { and, eq } from "drizzle-orm";
import type { Adapter, AdapterAccount, AdapterSession, AdapterUser } from "next-auth/adapters";
import { accounts, getDb, sessions, users, verificationTokens } from "@/lib/db";

const first = <T>(rows: T[]) => rows[0] ?? null;

export function draftloftAdapter(): Adapter {
  const db = getDb();
  return {
    async createUser({ id: _id, ...data }) {
      void _id; // the users table makes its own id
      const [u] = await db.insert(users).values(data).returning();
      return u as AdapterUser;
    },
    async getUser(id) {
      return first(await db.select().from(users).where(eq(users.id, id))) as AdapterUser | null;
    },
    async getUserByEmail(email) {
      return first(await db.select().from(users).where(eq(users.email, email))) as AdapterUser | null;
    },
    async getUserByAccount({ provider, providerAccountId }) {
      const row = first(
        await db
          .select({ user: users })
          .from(accounts)
          .innerJoin(users, eq(accounts.userId, users.id))
          .where(and(eq(accounts.provider, provider), eq(accounts.providerAccountId, providerAccountId))),
      );
      return (row?.user ?? null) as AdapterUser | null;
    },
    async updateUser({ id, ...data }) {
      const [u] = await db.update(users).set(data).where(eq(users.id, id)).returning();
      if (!u) throw new Error("No user found.");
      return u as AdapterUser;
    },
    async deleteUser(id) {
      await db.delete(users).where(eq(users.id, id));
    },
    async linkAccount(account) {
      await db.insert(accounts).values(account as AdapterAccount & { type: string });
    },
    async unlinkAccount({ provider, providerAccountId }) {
      await db.delete(accounts).where(and(eq(accounts.provider, provider), eq(accounts.providerAccountId, providerAccountId)));
    },
    async createSession(data) {
      const [s] = await db.insert(sessions).values(data).returning();
      return s as AdapterSession;
    },
    async getSessionAndUser(sessionToken) {
      const row = first(
        await db.select({ session: sessions, user: users }).from(sessions).innerJoin(users, eq(users.id, sessions.userId)).where(eq(sessions.sessionToken, sessionToken)),
      );
      return row as { session: AdapterSession; user: AdapterUser } | null;
    },
    async updateSession(data) {
      const [s] = await db.update(sessions).set(data).where(eq(sessions.sessionToken, data.sessionToken)).returning();
      return (s ?? null) as AdapterSession | null;
    },
    async deleteSession(sessionToken) {
      await db.delete(sessions).where(eq(sessions.sessionToken, sessionToken));
    },
    async createVerificationToken(data) {
      const [t] = await db.insert(verificationTokens).values(data).returning();
      return t;
    },
    async useVerificationToken({ identifier, token }) {
      return first(await db.delete(verificationTokens).where(and(eq(verificationTokens.identifier, identifier), eq(verificationTokens.token, token))).returning());
    },
  };
}
