import { PaletteSwitcher } from "@/components/theme/palette-switcher";

export default function WriterSettingsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Writer settings</h1>
      <p className="mt-3 text-[var(--muted)]">Profile, publishing defaults, and appearance preferences.</p>
      <div className="mt-8">
        <PaletteSwitcher />
      </div>
    </main>
  );
}
