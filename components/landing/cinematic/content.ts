import { SPREADS } from "../selected-work";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";

/**
 * Everything the five scenes say, in one place. The DOM layers and the WebGL world both read
 * from here, so the book that flies out of the shelf and the preview beside it always agree.
 */

export const PALETTE = {
  paper: "#F7F2EB",
  beige: "#EAE2D6",
  olive: "#8B9A6E",
  oliveDeep: "#5A6840",
  ink: "#37372F",
} as const;

/**
 * Each story is shown in a different reading format, so the scene also shows the range of
 * writing on Draftloft: a photo story, a pull quote, a memoir's opening lines.
 */
export const STORIES = [
  {
    ...SPREADS[0],
    author: "Mira Chen",
    read: "9 min",
    room: 1,
    format: "photo" as const,
    label: "Photo story",
    mode: "amber" as PaletteName,
    excerpt: "Valley road, late September. The bakery opens when the bread is ready, not before.",
  },
  {
    ...SPREADS[1],
    author: "Noah Iyer",
    read: "7 min",
    room: 0,
    format: "quote" as const,
    label: "Pull quote",
    mode: "contrast" as PaletteName,
    excerpt: "Every internal tool is a promise to keep it alive. Most teams only price the first half.",
  },
  {
    ...SPREADS[2],
    author: "Ari Patel",
    read: "12 min",
    room: 4,
    tag: "Memoir",
    format: "excerpt" as const,
    label: "Opening lines",
    mode: "plum" as PaletteName,
    excerpt:
      "The room had held everything for eleven years: the letters, the shelf of half-read books, a box marked later. Clearing it took a weekend. Deciding what it meant took the rest of the year.",
  },
].map((s) => ({
  title: s.title,
  deck: s.deck,
  tag: s.tag,
  author: s.author,
  read: s.read,
  image: s.image,
  href: s.href,
  room: s.room,
  format: s.format,
  label: s.label,
  excerpt: s.excerpt,
  mode: s.mode,
}));

export type Story = (typeof STORIES)[number];

/** Scene 03. Each Room links to its real tag page. */
export const ROOMS = [
  { name: "Technology", slug: "technology", color: "#7E8B9A", line: "Tools, systems, and the people who keep them running." },
  { name: "Travel", slug: "travel", color: "#C39A6B", line: "Field notes from roads, rivers and slow towns." },
  { name: "Creativity", slug: "creativity", color: "#A3563B", line: "Process, craft, and the half-finished things in between." },
  { name: "Lifestyle", slug: "lifestyle", color: "#8B9A6E", line: "Homes, habits, food and the shape of an ordinary day." },
  { name: "Fiction", slug: "fiction", color: "#37372F", line: "Short stories, serials and worlds you can step into." },
] as const;

/**
 * Photos for each Room's collage in scene 03, three per Room, self-hosted in /public/rooms/.
 * From Pixabay (free under the Pixabay Content License). Photographers, by file:
 *  technology: StartupStockPhotos, RonaldCandonga, StartupStockPhotos
 *  travel:     Simoooooooonn, George59, took_a_snap
 *  creativity: bodobe, webandi, freephotocc
 *  lifestyle:  freephotocc, Sophkins, MarieXMartin
 *  fiction:    garten-gg, kerttu, DariuszSankowski
 */
export const ROOM_IMAGES: Record<(typeof ROOMS)[number]["slug"], string[]> = Object.fromEntries(
  ["technology", "travel", "creativity", "lifestyle", "fiction"].map((slug) => [slug, [1, 2, 3].map((n) => `/rooms/${slug}-${n}.jpg`)]),
) as Record<(typeof ROOMS)[number]["slug"], string[]>;

/** Scene 04: what gets written on the open notebook. */
export const DRAFT = {
  title: "The year I learned to listen",
  byline: "by you",
} as const;

/**
 * Reading modes are the reader's real palettes (Reading preferences → PaletteSwitcher), read from
 * the same source so the landing page can never show a mode the product doesn't have.
 */
export const READING_MODES = (Object.keys(palettes) as PaletteName[]).map((key) => ({
  key,
  label: palettes[key].label,
  bg: palettes[key].css["--background"],
  fg: palettes[key].css["--foreground"],
  muted: palettes[key].css["--muted"],
  accent: palettes[key].css["--accent"],
}));
export const modeOf = (key: PaletteName) => READING_MODES.find((m) => m.key === key)!;
