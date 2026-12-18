/**
 * Reader settings. Since Phase 2 the database is the source of truth (app/actions/reader.ts);
 * the reading look and layout are also mirrored in localStorage so pages paint in the right
 * colours instantly (keys draftloft-reading, draftloft-palette, draftloft-reader-layout).
 * draftloft-saved and draftloft-highlights are old keys, moved to the database once by
 * importLocalOnce() and then removed.
 */
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";
import { READING_FONTS, READING_GRAIN, READING_TEXTURES, type ReadingFont, type ReadingGrain, type ReadingTexture } from "@/lib/theme/reading-fonts";

export type ReadingPrefs = { palette: PaletteName; size: "s" | "m" | "l"; font: ReadingFont; texture: ReadingTexture; grain: ReadingGrain };
export const DEFAULT_PREFS: ReadingPrefs = { palette: "amber", size: "m", font: "literata", texture: "paper", grain: "off" };

/** Saved settings (this browser or the account) laid over `base`, keeping only values that still exist:
    a texture that was removed, such as Parchment, falls back to the base one. */
export function cleanPrefs(stored: Partial<Record<keyof ReadingPrefs, unknown>> | null | undefined, base: ReadingPrefs = DEFAULT_PREFS): ReadingPrefs {
  const s = stored ?? {};
  return {
    ...base,
    ...(typeof s.size === "string" && ["s", "m", "l"].includes(s.size) ? { size: s.size as ReadingPrefs["size"] } : {}),
    ...(READING_FONTS.some((f) => f.id === s.font) ? { font: s.font as ReadingFont } : {}),
    ...(READING_TEXTURES.some((t) => t.id === s.texture) ? { texture: s.texture as ReadingTexture } : {}),
    ...(READING_GRAIN.some((g) => g.id === s.grain) ? { grain: s.grain as ReadingGrain } : {}),
    ...(typeof s.palette === "string" && s.palette in palettes ? { palette: s.palette as PaletteName } : {}),
  };
}

export type Layout = {
  align: "left" | "justify";
  width: "narrow" | "normal" | "wide";
  leading: "tight" | "normal" | "loose";
  images: "wide" | "column" | "wrap" | "off";
};
export const DEFAULT_LAYOUT: Layout = { align: "left", width: "normal", leading: "normal", images: "column" };

export type Highlight = { id: string; block: number; start: number; end: number; color: string; text: string };

export const HIGHLIGHT_COLORS = [
  { id: "yellow", name: "Yellow", value: "#efdfa0" },
  { id: "green", name: "Green", value: "#cfe0c4" },
  { id: "pink", name: "Pink", value: "#ecd2e0" },
  { id: "blue", name: "Blue", value: "#d2e1ec" },
] as const;


function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function loadPrefs(): ReadingPrefs {
  const stored = read<Partial<ReadingPrefs>>("draftloft-reading", {});
  let palette: string | null = null;
  try {
    palette = localStorage.getItem("draftloft-palette");
  } catch {}
  return cleanPrefs({ ...stored, ...(palette ? { palette } : {}) });
}
export function savePrefs(p: ReadingPrefs) {
  write("draftloft-reading", p);
  try {
    localStorage.setItem("draftloft-palette", p.palette);
  } catch {}
}

export const loadLayout = (): Layout => ({ ...DEFAULT_LAYOUT, ...read<Partial<Layout>>("draftloft-reader-layout", {}) });
export const saveLayout = (l: Layout) => write("draftloft-reader-layout", l);

/**
 * One-time move of saved stories and highlights from this browser into the database
 * (they were kept in localStorage before Phase 2). Runs once per browser.
 */
let importing: Promise<void> | null = null;
export function importLocalOnce(send: (d: { saved: string[]; highlights: Record<string, Highlight[]> }) => Promise<unknown>) {
  if (typeof window === "undefined") return Promise.resolve();
  return (importing ??= (async () => {
    try {
      if (localStorage.getItem("draftloft-imported")) return;
      const saved = read<string[]>("draftloft-saved", []);
      const highlights = read<Record<string, Highlight[]>>("draftloft-highlights", {});
      if (saved.length || Object.keys(highlights).length) await send({ saved, highlights });
      localStorage.setItem("draftloft-imported", "1");
      localStorage.removeItem("draftloft-saved");
      localStorage.removeItem("draftloft-highlights");
    } catch {
      importing = null; // try again next time
    }
  })());
}
