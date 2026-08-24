import Link from "next/link";

const footerGroups = [
  {
    title: "Product",
    links: [
      ["Feed", "/feed"],
      ["Write", "/write"],
      ["Search", "/search"],
      ["Bookmarks", "/bookmarks"],
    ],
  },
  {
    title: "Community",
    links: [
      ["Writers", "/writers"],
      ["Topics", "/tags"],
      ["About", "/about"],
      ["Notifications", "/notifications"],
    ],
  },
  {
    title: "Workspace",
    links: [
      ["Dashboard", "/dashboard"],
      ["Drafts", "/dashboard/drafts"],
      ["Analytics", "/dashboard/analytics"],
      ["Settings", "/settings/appearance"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#24332b] bg-[#0b100e] text-[#f7f4ea]">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(215,234,135,0.08)_1px,transparent_1px),linear-gradient(180deg,rgba(215,234,135,0.05)_1px,transparent_1px)] bg-[size:84px_84px] opacity-50"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(72rem,calc(100%-3rem))] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#d7ea87]/70 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-18">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1.85fr]">
          <div>
            <Link className="group inline-flex items-center gap-3" href="/" aria-label="Draftloft home">
              <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-[8px] bg-[#f7f4ea] text-[#101815] shadow-[inset_0_0_0_1px_rgba(16,24,21,0.12)]">
                <span className="absolute h-16 w-px rotate-45 bg-[#52662f]/70" />
                <span className="relative text-sm font-black tracking-[-0.08em]">DL</span>
              </span>
              <span className="text-2xl font-black tracking-[-0.045em]">
                Draft<span className="font-medium italic">loft</span>
              </span>
            </Link>

            <p className="mt-6 max-w-md text-[1.05rem] leading-8 text-[#c9d1c4]">
              A quiet publishing home for essays, guides, field notes, and stories. Built for readers first, with enough structure for writers to grow.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="button-on-dark" href="/signup">
                Join free
              </Link>
              <Link className="button-dark-secondary" href="/feed">
                Read the feed
              </Link>
            </div>
          </div>

          <nav className="grid gap-8 sm:grid-cols-3" aria-label="Footer navigation">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-[0.72rem] font-black uppercase tracking-[0.18em] text-[#d7ea87]">
                  {group.title}
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-[#c9d1c4]">
                  {group.links.map(([label, href]) => (
                    <li key={href}>
                      <Link className="transition-colors duration-300 hover:text-[#f7f4ea]" href={href}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#24332b] pt-6 text-sm text-[#8f9c91] md:flex-row md:items-center md:justify-between">
          <p>Currently working as a front-end product scaffold with live sample content.</p>
          <p>Free publishing, no ads, no pricing wall.</p>
        </div>
      </div>
    </footer>
  );
}
