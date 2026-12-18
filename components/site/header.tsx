"use client";

import Link from "next/link";
import { ArrowIcon } from "./arrow-icon";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type SiteHeaderProps = {
  /** The landing page toggles `is-scrolled` on this once the hero is left. */
  headerRef?: React.RefObject<HTMLElement | null>;
};

const links = [
  ["Explore", "/explore"],
  ["Rooms", "/rooms"],
  ["Account", "/account"],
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
 * Minimal top navigation: brand left, three links centred, Start writing right.
 * Transparent over the hero paper, a quiet solid bar once the page moves.
 * Below 820px the links fold into a full-page menu.
 */
export function SiteHeader({ headerRef }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  // A quiet dot on Account when notifications are waiting (always 0 for visitors).
  const [unread, setUnread] = useState(0);
  // Signed-in readers get Start writing and My writing in the phone menu too.
  const [signedIn, setSignedIn] = useState(false);
  const path = usePathname();
  useEffect(() => {
    let live = true;
    fetch("/api/notifications/unread", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ n: number; signedIn?: boolean }>) : { n: 0, signedIn: false }))
      .then(({ n, signedIn: s }) => {
        if (!live) return;
        setUnread(n);
        setSignedIn(!!s);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [path]);
  const dot = (href: string) =>
    href === "/account" && unread > 0 ? (
      <span className="nav__dot" role="img" aria-label={`${unread} new ${unread === 1 ? "notification" : "notifications"}`} />
    ) : null;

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
                  <Link href={href}>
                    {label}
                    {dot(href)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__end">
            <Link className="cta cta--accent cta--solid nav__cta" href="/write">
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
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} onClick={() => setOpen(false)}>
                    {label}
                    {dot(href)}
                  </Link>
                </li>
              ))}
              {signedIn && (
                <li>
                  <Link href="/account#writing" onClick={() => setOpen(false)}>
                    My writing
                  </Link>
                </li>
              )}
            </ul>
            {signedIn && (
              <Link className="cta cta--accent cta--solid menu-sheet__write" href="/write" onClick={() => setOpen(false)}>
                <span className="cta__label">Start writing</span>
                <span className="cta__mark">
                  <ArrowIcon />
                </span>
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
