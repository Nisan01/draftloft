import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between md:px-10">
        <p>Draftloft is a free publishing home for readers and writers.</p>
        <div className="flex gap-4">
          <Link href="/about">About</Link>
          <Link href="/feed">Feed</Link>
          <Link href="/writers">Writers</Link>
        </div>
      </div>
    </footer>
  );
}
