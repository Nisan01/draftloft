import Link from "next/link";

export function Tabs({ items }: { items: Array<{ href: string; label: string }> }) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
      {items.map((item) => (
        <Link className="button-secondary min-h-9 px-3 text-sm" href={item.href} key={item.href}>
          {item.label}
        </Link>
      ))}
    </div>
  );
}
