"use server";

import { getCurrentUserId } from "@/lib/auth/current-user";
import { EXT, IMMUTABLE, imageKey, presignPut, publicUrl } from "@/lib/storage/s3";

/** Images are compressed in the browser first; anything bigger than this was not. */
const MAX_BYTES = 3 * 1024 * 1024;

export type UploadTicket =
  | { ok: true; uploadUrl: string; url: string; headers: Record<string, string> }
  | { ok: false; error: string };

/**
 * Step 1 of an image upload: check the file and hand back a presigned URL the browser can PUT
 * it to (step 2), plus the public URL to put in the story. No image bytes pass through here.
 */
export async function createImageUpload(input: { type: string; size: number }): Promise<UploadTicket> {
  if (!EXT[input.type]) return { ok: false, error: "Only WebP, JPEG and PNG images can be added." };
  if (!Number.isInteger(input.size) || input.size <= 0) return { ok: false, error: "That image looks empty." };
  if (input.size > MAX_BYTES) return { ok: false, error: "That image is too large. Try a smaller one." };
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { ok: false, error: "Sign in to add images." };
    const key = imageKey(userId, input.type);
    const uploadUrl = await presignPut(key, input.type, input.size);
    return { ok: true, uploadUrl, url: publicUrl(key), headers: { "Content-Type": input.type, "Cache-Control": IMMUTABLE } };
  } catch (e) {
    console.error("[createImageUpload]", (e as Error)?.message ?? e);
    return { ok: false, error: "Image upload is not available right now." };
  }
}
