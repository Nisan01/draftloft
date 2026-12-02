import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="foot">
      <Link className="foot__brand" href="/" aria-label="Draftloft home">
        Draft<span className="font-display-italic">loft</span>
      </Link>
      <button className="foot__top" type="button" data-to-top>
        Back to top
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="foot__copy">© {new Date().getFullYear()} Draftloft</p>
    </footer>
  );
}
