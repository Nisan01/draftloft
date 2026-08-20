import { auth } from "@/auth";

export async function getCurrentSession() {
  return auth();
}

export async function getCurrentRole() {
  const session = await getCurrentSession();
  return session?.user?.role ?? "reader";
}
