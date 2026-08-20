"use client";

import Link from "next/link";

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[var(--border)] bg-[var(--surface)] text-center text-xs md:hidden">
      {[
        ["Home", "/"],
        ["Feed", "/feed"],
        ["Write", "/write"],
        ["Me", "/dashboard"],
      ].map(([label, href]) => (
        <Link className="py-3" href={href} key={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
