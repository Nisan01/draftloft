export type PaletteName = "ink" | "sage" | "plum" | "amber" | "blue" | "contrast";

export type PaletteDefinition = {
  label: string;
  swatches: string[];
  css: Record<string, string>;
};
