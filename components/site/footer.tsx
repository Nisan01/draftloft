import Link from "next/link";

const links = [
  ["Read", "/feed"],
  ["Write", "/write"],
  ["Writers", "/writers"],
  ["About", "/about"],
] as const;

export function SiteFooter() {
  return (
    <footer className="foot">
      <Link className="foot__brand" href="/" aria-label="Draftloft home">
        Draft<span className="font-display-italic">loft</span>
      </Link>
      <nav aria-label="Footer">
        <ul className="foot__links">
          {links.map(([label, href]) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="foot__copy">© {new Date().getFullYear()} Draftloft</p>
    </footer>
  );
}
