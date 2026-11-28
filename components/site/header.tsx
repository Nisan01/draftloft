"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowIcon } from "./arrow-icon";

type SiteHeaderProps = {
  /** The landing page toggles `is-scrolled` on this once the hero is left. */
  headerRef?: React.RefObject<HTMLElement | null>;
};

const links = [
  ["Work", "/#works"],
  ["Read", "/feed"],
  ["Write", "/write"],
  ["Writers", "/writers"],
  ["About", "/about"],
] as const;

function Brand() {
  return (
    <Link className="nav__brand" href="/" aria-label="Draftloft home">
      <span className="nav__mark">
        <svg viewBox="0 0 24 24" className="logo-mark" fill="none" aria-hidden="true">
          <path d="M5 5.5h14M5 12h9M5 18.5h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" pathLength="1" />
          <path d="M17.5 8.5 21 12l-3.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        </svg>
      </span>
      <span className="nav__word">
        Draft<span className="font-display-italic">loft</span>
      </span>
    </Link>
  );
}

/**
 * Minimal top navigation: brand left, links centred, one action right.
 * Transparent over the hero paper, a quiet solid bar once the page moves.
 * Below 820px the links fold into a full-page menu.
 */
export function SiteHeader({ headerRef }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <header className={`nav ${open ? "is-open" : ""}`} ref={headerRef}>
        <div className="nav__in">
          <Brand />

          <nav className="nav__links" aria-label="Primary">
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__end">
            <Link className="cta cta--accent cta--solid nav__cta" href="/signup">
              <span className="cta__label">Start writing</span>
              <span className="cta__mark">
                <ArrowIcon />
              </span>
            </Link>
            <button
              aria-controls="landing-menu"
              aria-expanded={open}
              className="nav__menu"
              onClick={() => setOpen((v) => !v)}
              type="button"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="menu-sheet" id="landing-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <nav aria-label="Menu">
            <ul>
              {links.map(([label, href], i) => (
                <li key={href}>
                  <Link href={href} onClick={() => setOpen(false)}>
                    <span className="menu-sheet__n">0{i + 1}</span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link className="cta cta--accent cta--solid" href="/signup" onClick={() => setOpen(false)}>
            <span className="cta__label">Start writing</span>
            <span className="cta__mark">
              <ArrowIcon />
            </span>
          </Link>
        </div>
      )}
    </>
  );
}
