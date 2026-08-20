"use server";

import { auth } from "@/auth";

export async function completeOnboarding(_formData: FormData) {
  void _formData;
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return { ok: true };
}
