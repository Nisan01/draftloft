import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="foot">
      <Link className="foot__brand" href="/" aria-label="Draftloft home">
        Draft<span className="font-display-italic">loft</span>
      </Link>
      <p className="foot__copy">© {new Date().getFullYear()} Draftloft</p>
    </footer>
  );
}
