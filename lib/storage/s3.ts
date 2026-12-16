/**
 * Object storage (S3-compatible, currently Neon storage) for story images.
 * Server only: it reads the secret keys. The browser never sees them; it gets a short-lived
 * presigned URL from `createImageUpload` (app/actions/uploads.ts) and uploads straight to the bucket.
 */
import { DeleteObjectCommand, DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/** Images never change after upload (each gets a new random name), so caches may keep them forever. */
export const IMMUTABLE = "public, max-age=31536000, immutable";

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

let client: S3Client | null = null;
/** Created on first use, so builds and pages that never upload do not need the storage keys. */
export function s3(): S3Client {
  client ??= new S3Client({
    region: env("AWS_REGION"),
    endpoint: env("AWS_ENDPOINT_URL_S3"),
    credentials: { accessKeyId: env("AWS_ACCESS_KEY_ID"), secretAccessKey: env("AWS_SECRET_ACCESS_KEY") },
    forcePathStyle: true,
  });
  return client;
}

export const bucket = () => process.env.S3_BUCKET || "draftloft-bucket";

/**
 * Where readers load a stored file from. Defaults to the bucket's own public address; set
 * S3_PUBLIC_URL to put a CDN or custom domain in front later without touching stored keys.
 */
export function publicBase(): string {
  const base = process.env.S3_PUBLIC_URL || `${env("AWS_ENDPOINT_URL_S3")}/${bucket()}`;
  return base.replace(/\/+$/, "");
}

export const publicUrl = (key: string) => `${publicBase()}/${key}`;

/** True for URLs that point at our bucket (used to refuse anything else in published stories). */
export const isStoredUrl = (url: string) => url.startsWith(`${publicBase()}/`);

/**
 * A presigned PUT, valid for `expiresIn` seconds, for exactly this key, type, size and cache
 * header: the signature covers them, so the browser cannot swap in a bigger or different file.
 */
export function presignPut(key: string, contentType: string, size: number, expiresIn = 120) {
  const cmd = new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType, ContentLength: size, CacheControl: IMMUTABLE });
  return getSignedUrl(s3(), cmd, { expiresIn, signableHeaders: new Set(["content-type", "content-length", "cache-control"]) });
}

/** Upload from the server (used by the backfill script). */
export async function putObject(key: string, body: Uint8Array, contentType: string) {
  await s3().send(new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body, ContentType: contentType, CacheControl: IMMUTABLE }));
  return publicUrl(key);
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
}

/** Every object under `prefix`, with its size and upload time (follows pagination). */
export async function listObjects(prefix: string) {
  const out: { key: string; size: number; modified: Date }[] = [];
  let token: string | undefined;
  do {
    const page = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: prefix, ContinuationToken: token }));
    for (const o of page.Contents ?? []) if (o.Key) out.push({ key: o.Key, size: o.Size ?? 0, modified: o.LastModified ?? new Date() });
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return out;
}

/** Delete many objects, 1000 per request (the S3 limit). Returns how many were deleted. */
export async function deleteObjects(keys: string[]) {
  let done = 0;
  for (let i = 0; i < keys.length; i += 1000) {
    const chunk = keys.slice(i, i + 1000);
    const res = await s3().send(new DeleteObjectsCommand({ Bucket: bucket(), Delete: { Objects: chunk.map((Key) => ({ Key })), Quiet: true } }));
    for (const e of res.Errors ?? []) console.error(`could not delete ${e.Key}: ${e.Message}`);
    done += chunk.length - (res.Errors?.length ?? 0);
  }
  return done;
}

export const EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

/** articles/<user>/<yyyy-mm>/<random>.webp: grouped by writer and month, never guessable or reused. */
export function imageKey(userId: string, contentType: string) {
  const month = new Date().toISOString().slice(0, 7);
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, "") || "anon";
  return `articles/${safeUser}/${month}/${crypto.randomUUID()}.${EXT[contentType] ?? "bin"}`;
}
