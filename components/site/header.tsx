import Link from "next/link";

const links = [
  ["Read", "/feed"],
  ["Write", "/write"],
  ["Writers", "/writers"],
  ["About", "/about"],
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10">
        <Link className="group flex items-center gap-3" href="/" aria-label="Draftloft home">
          <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[8px] bg-[#111916] text-[#ecf5c7] shadow-[inset_0_0_0_1px_rgba(236,245,199,0.22)]">
            <span className="absolute h-14 w-px rotate-45 bg-[#b7cf62]/70" />
            <span className="relative text-sm font-black tracking-[-0.08em]">DL</span>
          </span>
          <span className="text-xl font-black tracking-[-0.055em] text-[var(--foreground)]">
            Draft<span className="font-medium italic">loft</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--muted)] md:flex">
          {links.map(([label, href]) => (
            <Link className="transition hover:text-[var(--foreground)]" href={href} key={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link className="button-secondary hidden md:inline-flex" href="/login">
            Log in
          </Link>
          <Link className="button-primary" href="/signup">
            Join free
          </Link>
        </div>
      </div>
    </header>
  );
}
