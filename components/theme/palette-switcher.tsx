"use client";

import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";

export function PaletteSwitcher() {
  function selectPalette(name: PaletteName) {
    window.localStorage.setItem("draftloft-palette", name);
    window.location.reload();
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {Object.entries(palettes).map(([name, palette]) => (
        <button
          className="rounded-[8px] border border-[var(--border)] p-4 text-left"
          key={name}
          onClick={() => selectPalette(name as PaletteName)}
          type="button"
        >
          <span className="flex gap-2">
            {palette.swatches.map((swatch) => (
              <span className="h-6 w-6 rounded-full border border-[var(--border)]" key={swatch} style={{ background: swatch }} />
            ))}
          </span>
          <span className="mt-3 block font-semibold">{palette.label}</span>
        </button>
      ))}
    </div>
  );
}
