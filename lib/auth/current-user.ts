import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** The signed-in user's id, or null for visitors. */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

/** For pages that need an account: sends visitors to /login and brings them back afterwards. */
export async function requireUserId(returnTo: string): Promise<string> {
  const id = await getCurrentUserId();
  if (!id) redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}`);
  return id;
}
