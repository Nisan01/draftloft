"use client";

import { useEffect } from "react";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const saved = window.localStorage.getItem("draftloft-palette") as PaletteName | null;
    const selected = saved && palettes[saved] ? palettes[saved] : null;

    // D4: no forced fallback — with no saved palette, globals.css :root and
    // the OS prefers-color-scheme rule stay in charge.
    if (!selected) return;

    Object.entries(selected.css).forEach(([key, value]) => {
      document.documentElement.style.setProperty(key, value);
    });
    window.dispatchEvent(new CustomEvent("draftloft-palette-change"));
  }, []);

  return <div>{children}</div>;
}
