import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="foot">
      <Link className="foot__brand" href="/" aria-label="Draftloft home">
        Draft<span className="font-display-italic">loft</span>
      </Link>
      <button className="foot__top" type="button" data-to-top>
        Back to top
        <span className="foot__hand" aria-hidden="true">
          👆
        </span>
      </button>
      <p className="foot__copy">© {new Date().getFullYear()} Draftloft</p>
    </footer>
  );
}
