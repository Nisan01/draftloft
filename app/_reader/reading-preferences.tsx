import { PaletteSwitcher } from "@/components/theme/palette-switcher";

export function ReadingPreferences() {
  return (
    <aside className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="font-semibold">Reading preferences</h2>
      <div className="mt-4">
        <PaletteSwitcher />
      </div>
    </aside>
  );
}
