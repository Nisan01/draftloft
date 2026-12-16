/**
 * Login (Auth.js / NextAuth v5): Google and GitHub, sessions stored in Neon (`sessions` table),
 * users and linked accounts through lib/auth/adapter.ts (tables in utils/db/schema/auth.ts).
 *
 * Env: AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, AUTH_GITHUB_ID, AUTH_GITHUB_SECRET.
 * OAuth callback URLs: <site>/api/auth/callback/google and <site>/api/auth/callback/github.
 */
import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { eq } from "drizzle-orm";
import { draftloftAdapter } from "@/lib/auth/adapter";
import { getDb, users } from "@/lib/db";
import { toSlug } from "@/lib/utils/slug";

export type SessionRole = "reader" | "writer" | "admin";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: SessionRole; username: string | null } & DefaultSession["user"];
  }
  interface User {
    role?: SessionRole;
    username?: string | null;
  }
}

/** A free username from the person's name or email: "nishan-chauhan", else "nishan-chauhan-4821". */
async function pickUsername(name?: string | null, email?: string | null) {
  const base = toSlug(name || email?.split("@")[0] || "reader").slice(0, 24).replace(/-+$/, "") || "reader";
  const db = getDb();
  for (let i = 0; i < 5; i++) {
    const candidate = i === 0 ? base : `${base}-${Math.floor(1000 + Math.random() * 9000)}`;
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.username, candidate)).limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: draftloftAdapter(),
  session: { strategy: "database", maxAge: 60 * 60 * 24 * 30 },
  // Google and GitHub both verify email addresses, so the same person may use either button.
  providers: [Google({ allowDangerousEmailAccountLinking: true }), GitHub({ allowDangerousEmailAccountLinking: true })],
  pages: { signIn: "/login", error: "/login" },
  trustHost: true,
  callbacks: {
    // Only what pages need: never the session token or the whole user row (this reaches the browser).
    session({ session, user }) {
      return {
        expires: session.expires,
        user: { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role ?? "reader", username: user.username ?? null },
      } as typeof session;
    },
  },
  events: {
    // New accounts start as readers (column default) and get a username for their profile URL.
    async createUser({ user }) {
      if (!user.id) return;
      await getDb()
        .update(users)
        .set({ username: await pickUsername(user.name, user.email) })
        .where(eq(users.id, user.id));
    },
  },
}));
