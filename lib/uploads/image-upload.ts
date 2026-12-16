/**
 * Browser side of story images: compress, then upload straight to object storage.
 *
 *   1. compressImage   resize + WebP in a canvas (also drops EXIF data such as GPS location)
 *   2. createImageUpload (server action) checks type/size and returns a presigned PUT URL
 *   3. PUT the file to that URL; the story keeps only the returned public URL
 */
import { createImageUpload } from "@/app/actions/uploads";

export type ImageKind = "cover" | "body" | "avatar";

/**
 * Long side in px and target size in KB. A reading column is about 700 px wide, so 2000 px
 * stays sharp on 2x screens and in the wide layout; covers run full width, so they get more.
 */
const PRESETS: Record<ImageKind, { max: number; budget: number }> = {
  body: { max: 2000, budget: 400 },
  cover: { max: 2400, budget: 550 },
  avatar: { max: 512, budget: 90 }, // shown at most about 160 px wide
};

/** Never go below 0.75: past that, skies band and fine detail smears. Shrink the image instead. */
const QUALITIES = [0.85, 0.8, 0.75];

const encode = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), type, q));

function draw(src: ImageBitmap, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, w, h);
  return c;
}

export async function compressImage(file: Blob, kind: ImageKind): Promise<Blob> {
  const { max, budget } = PRESETS[kind];
  const bmp = await createImageBitmap(file);
  try {
    // Screenshots and graphics (PNG) carry text and flat colour: start at a higher quality.
    const qualities = file.type === "image/png" ? [0.92, ...QUALITIES] : QUALITIES;
    let scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    let best: Blob | null = null;
    for (let round = 0; round < 4; round++) {
      const c = draw(bmp, Math.max(1, Math.round(bmp.width * scale)), Math.max(1, Math.round(bmp.height * scale)));
      const probe = await encode(c, "image/webp", 0.8);
      const type = probe.type === "image/webp" ? "image/webp" : "image/jpeg"; // old Safari cannot write WebP
      for (const q of qualities) {
        best = await encode(c, type, q);
        if (best.size <= budget * 1024) return best;
      }
      scale *= 0.85; // still too heavy at good quality: fewer pixels, not worse pixels
    }
    return best!;
  } finally {
    bmp.close();
  }
}

/** Upload an already-compressed image; resolves to its public URL. */
export async function uploadBlob(blob: Blob): Promise<string> {
  const ticket = await createImageUpload({ type: blob.type, size: blob.size });
  if (!ticket.ok) throw new Error(ticket.error);
  const res = await fetch(ticket.uploadUrl, { method: "PUT", body: blob, headers: ticket.headers });
  if (!res.ok) throw new Error("The image could not be uploaded. Check your connection and try again.");
  return ticket.url;
}

export async function uploadImage(file: Blob, kind: ImageKind): Promise<string> {
  return uploadBlob(await compressImage(file, kind));
}

export const isInlineImage = (src: unknown): src is string => typeof src === "string" && src.startsWith("data:image/");

/**
 * Drafts saved before uploads existed keep their images as data URLs. Upload those and swap in
 * the URLs, so Publish only ever sends links. Returns a new doc; the input is not changed.
 */
export async function uploadInlineImages<T>(doc: T, kind: ImageKind = "body"): Promise<T> {
  const walk = async (n: unknown): Promise<unknown> => {
    if (Array.isArray(n)) return Promise.all(n.map(walk));
    if (!n || typeof n !== "object") return n;
    const node = n as { type?: string; attrs?: Record<string, unknown> };
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(n)) out[k] = await walk(v);
    const src = node.attrs?.src;
    if (node.type === "image" && isInlineImage(src)) {
      const blob = await (await fetch(src)).blob();
      out.attrs = { ...node.attrs, src: await uploadImage(blob, kind) };
    }
    return out;
  };
  return (await walk(doc)) as T;
}
