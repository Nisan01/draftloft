import Link from "next/link";

const adminLinks = [
  ["Overview", "/admin"],
  ["Users", "/admin/users"],
  ["Moderation", "/admin/moderation"],
  ["Tags", "/admin/tags"],
  ["Featured", "/admin/featured"],
  ["Analytics", "/admin/analytics"],
  ["Announcements", "/admin/announcements"],
];

export function AdminSidebar() {
  return (
    <aside className="h-fit rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="font-semibold">Admin</p>
      <nav className="mt-4 grid gap-2 text-sm">
        {adminLinks.map(([label, href]) => (
          <Link className="rounded-[8px] px-3 py-2 text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)]" href={href} key={href}>
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
