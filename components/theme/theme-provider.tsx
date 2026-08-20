"use client";

import { useEffect } from "react";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const saved = window.localStorage.getItem("draftloft-palette") as PaletteName | null;
    const selected = saved && palettes[saved] ? palettes[saved] : palettes.ink;
    Object.entries(selected.css).forEach(([key, value]) => {
      document.documentElement.style.setProperty(key, value);
    });
  }, []);

  return <div>{children}</div>;
}
