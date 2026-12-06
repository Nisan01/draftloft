/**
 * Reader state kept in localStorage until accounts and the database exist.
 * Keys: draftloft-reading (shared with the Account page), draftloft-palette,
 * draftloft-reader-layout, draftloft-saved, draftloft-highlights.
 */
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";
import { READING_FONTS, READING_TEXTURES, type ReadingFont, type ReadingTexture } from "@/lib/theme/reading-fonts";

export type ReadingPrefs = { palette: PaletteName; size: "s" | "m" | "l"; font: ReadingFont; texture: ReadingTexture };
export const DEFAULT_PREFS: ReadingPrefs = { palette: "amber", size: "m", font: "literata", texture: "paper" };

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

/** Demo saved list, used until the reader saves something of its own. */
export const DEFAULT_SAVED = ["night-train-to-lviv", "a-blue-i-cannot-buy", "winter-orchard", "small-rooms", "the-map-of-forgotten-wifi", "clay-and-patience"];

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
  return {
    ...DEFAULT_PREFS,
    ...(stored.size && ["s", "m", "l"].includes(stored.size) ? { size: stored.size } : {}),
    ...(READING_FONTS.some((f) => f.id === stored.font) ? { font: stored.font } : {}),
    ...(READING_TEXTURES.some((t) => t.id === stored.texture) ? { texture: stored.texture } : {}),
    ...(palette && palette in palettes ? { palette: palette as PaletteName } : {}),
  };
}
export function savePrefs(p: ReadingPrefs) {
  write("draftloft-reading", p);
  try {
    localStorage.setItem("draftloft-palette", p.palette);
  } catch {}
}

export const loadLayout = (): Layout => ({ ...DEFAULT_LAYOUT, ...read<Partial<Layout>>("draftloft-reader-layout", {}) });
export const saveLayout = (l: Layout) => write("draftloft-reader-layout", l);

export const loadSaved = () => read<string[]>("draftloft-saved", DEFAULT_SAVED);
export const storeSaved = (slugs: string[]) => write("draftloft-saved", slugs);

export const loadHighlights = (slug: string) => read<Record<string, Highlight[]>>("draftloft-highlights", {})[slug] ?? [];
export function storeHighlights(slug: string, list: Highlight[]) {
  const all = read<Record<string, Highlight[]>>("draftloft-highlights", {});
  all[slug] = list;
  write("draftloft-highlights", all);
}
