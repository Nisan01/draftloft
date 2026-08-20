import { palettes } from "@/lib/theme/palettes";

export function PalettePreview() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Object.entries(palettes).map(([name, palette]) => (
        <div className="rounded-[8px] border border-[var(--border)] p-4" key={name}>
          <p className="font-semibold">{palette.label}</p>
          <div className="mt-3 flex gap-2">
            {palette.swatches.map((swatch) => (
              <span className="h-8 w-8 rounded-full border border-[var(--border)]" key={swatch} style={{ background: swatch }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
