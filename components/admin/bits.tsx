/** Small server-safe pieces shared by the admin pages. */
import Link from "next/link";

export const compact = (n: number) => (n >= 10_000 ? new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n) : n.toLocaleString("en-GB"));

export const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

/** Stat tile: label, value, and an optional change over a named period. */
export function Stat({ label, value, delta, href }: { label: string; value: number; delta?: string; href?: string }) {
  const body = (
    <>
      <span className="ad-stat__label">{label}</span>
      <span className="ad-stat__value">{compact(value)}</span>
      {delta && <span className="ad-stat__delta">{delta}</span>}
    </>
  );
  return href ? (
    <Link className="ad-stat ad-stat--link" href={href}>
      {body}
    </Link>
  ) : (
    <div className="ad-stat">{body}</div>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="ad-head">
      <h1 className="ex-h2">{title}</h1>
      {children}
    </header>
  );
}

/** Filter chips that are plain links, so the page stays a server page and the URL is shareable. */
export function Chips({ items, current }: { items: { label: string; href: string; value: string }[]; current: string }) {
  return (
    <nav className="ad-chips" aria-label="Filter">
      {items.map((i) => (
        <Link key={i.value} href={i.href} aria-current={i.value === current ? "page" : undefined}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="ad-pager" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)}>Newer</Link> : <span />}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? <Link href={href(page + 1)}>Older</Link> : <span />}
    </nav>
  );
}

export function SearchBox({ q, placeholder, hidden }: { q: string; placeholder: string; hidden?: Record<string, string> }) {
  return (
    <form className="ad-search" role="search">
      {Object.entries(hidden ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <input type="search" name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} />
      <button type="submit" className="ac-btn">
        Search
      </button>
    </form>
  );
}
