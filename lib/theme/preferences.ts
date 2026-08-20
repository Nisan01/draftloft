import type { PaletteName } from "@/types/theme";

export type AppearancePreference = {
  palette: PaletteName;
  mode: "light" | "dark" | "sepia";
  fontSize: "sm" | "md" | "lg";
  readingWidth: "compact" | "comfortable" | "wide";
};

export const defaultAppearancePreference: AppearancePreference = {
  palette: "ink",
  mode: "light",
  fontSize: "md",
  readingWidth: "comfortable",
};
