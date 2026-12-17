"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["Overview", "/admin"],
  ["Moderation", "/admin/moderation"],
  ["Users", "/admin/users"],
  ["Stories", "/admin/stories"],
] as const;

export function AdminNav({ openReports }: { openReports: number }) {
  const path = usePathname();
  return (
    <nav className="ad-nav" aria-label="Admin">
      <p className="ad-nav__title">Admin</p>
      <ul>
        {LINKS.map(([label, href]) => {
          const on = href === "/admin" ? path === "/admin" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined}>
                {label}
                {href === "/admin/moderation" && openReports > 0 && <span className="ad-pill">{openReports}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
