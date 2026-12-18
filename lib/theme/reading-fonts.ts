import { Atkinson_Hyperlegible, EB_Garamond, Literata, Lora, Source_Serif_4 } from "next/font/google";

/**
 * Extra typefaces a reader can choose in Reading mode. Fraunces and Geist are already loaded
 * in app/layout.tsx. Each font exposes a CSS variable; add `readingFontVars` to a container
 * to make them available inside it.
 */
const literata = Literata({ subsets: ["latin"], variable: "--rf-literata", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--rf-lora", display: "swap" });
const garamond = EB_Garamond({ subsets: ["latin"], variable: "--rf-garamond", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--rf-source-serif", display: "swap" });
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--rf-atkinson", display: "swap" });

export const readingFontVars = [literata, lora, garamond, sourceSerif, atkinson].map((f) => f.variable).join(" ");

export const READING_FONTS = [
  { id: "fraunces", name: "Fraunces", note: "Draftloft", family: "var(--font-fraunces), Georgia, serif" },
  { id: "literata", name: "Literata", note: "Made for long reads", family: "var(--rf-literata), Georgia, serif" },
  { id: "garamond", name: "Garamond", note: "Old book", family: "var(--rf-garamond), Garamond, serif" },
  { id: "lora", name: "Lora", note: "Soft and warm", family: "var(--rf-lora), Georgia, serif" },
  { id: "source-serif", name: "Source Serif", note: "Crisp and modern", family: "var(--rf-source-serif), Georgia, serif" },
  { id: "geist", name: "Geist", note: "Clean sans", family: "var(--font-geist-sans), system-ui, sans-serif" },
  { id: "atkinson", name: "Atkinson", note: "Easiest to read", family: "var(--rf-atkinson), system-ui, sans-serif" },
] as const;

export type ReadingFont = (typeof READING_FONTS)[number]["id"];

export const READING_TEXTURES = [
  { id: "clean", name: "Clean" },
  { id: "paper", name: "Paper" },
  { id: "old-book", name: "Old book" },
  { id: "vintage", name: "Vintage" },
  { id: "newsprint", name: "Newsprint" },
  { id: "kraft", name: "Kraft" },
  { id: "cotton", name: "Cotton" },
  { id: "linen", name: "Linen" },
  { id: "ruled", name: "Notebook" },
] as const;

export type ReadingTexture = (typeof READING_TEXTURES)[number]["id"];

/** Film grain laid over any texture: off, medium or high. */
export const READING_GRAIN = [
  { id: "off", name: "Off" },
  { id: "m", name: "Medium" },
  { id: "h", name: "High" },
] as const;
export type ReadingGrain = (typeof READING_GRAIN)[number]["id"];
