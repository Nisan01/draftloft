"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { getCurrentUserId } from "@/lib/auth/current-user";
import { getDb, users } from "@/lib/db";
import { isStoredUrl } from "@/lib/storage/s3";

/** Only same-site paths, so a crafted link cannot send people elsewhere after login. */
const safePath = (p: unknown) => (typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? p : "/explore");

export async function signInWith(provider: "google" | "github", callbackUrl?: string) {
  await signIn(provider, { redirectTo: safePath(callbackUrl) });
}

export async function signOutNow() {
  await signOut({ redirectTo: "/" });
}

export type ProfileInput = { name: string; username: string; bio: string; image: string | null };
export type ProfileResult = { ok: true } | { ok: false; error: string };

const USERNAME = /^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])?$/;

export async function updateProfile(input: ProfileInput): Promise<ProfileResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { ok: false, error: "Sign in again to save your profile." };

  const name = input.name.trim().slice(0, 60);
  const username = input.username.trim().replace(/^@/, "").toLowerCase();
  const bio = input.bio.trim().slice(0, 160);
  if (!name) return { ok: false, error: "Add your name." };
  if (!USERNAME.test(username)) return { ok: false, error: "Usernames use 3 to 30 lowercase letters, numbers, - or _." };
  // Profile photos are either the one Google/GitHub gave us or one uploaded to our storage.
  const db = getDb();
  const [current] = await db.select({ image: users.image }).from(users).where(eq(users.id, userId)).limit(1);
  const image = input.image && (input.image === current?.image || isStoredUrl(input.image)) ? input.image : null;

  const [taken] = await db.select({ id: users.id }).from(users).where(and(eq(users.username, username), ne(users.id, userId))).limit(1);
  if (taken) return { ok: false, error: "That username is taken. Try another." };

  await db.update(users).set({ name, username, bio: bio || null, image }).where(eq(users.id, userId));
  revalidatePath("/account");
  return { ok: true };
}
