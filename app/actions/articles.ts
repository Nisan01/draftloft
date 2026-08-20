"use server";

import { auth } from "@/auth";
import { hasRole } from "@/lib/auth/roles";

export async function saveDraft(_formData: FormData) {
  void _formData;
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return { ok: true, status: "draft" };
}

export async function publishArticle(_formData: FormData) {
  void _formData;
  const session = await auth();
  if (!session?.user || !hasRole(session.user.role, "reader")) {
    throw new Error("Unauthorized");
  }

  return { ok: true, status: "published" };
}
