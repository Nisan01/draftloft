import { writers } from "@/lib/utils/mock-data";

export function UserTable() {
  return (
    <div className="mt-8 overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--surface)]">
      {writers.map((writer) => (
        <div className="grid gap-2 border-b border-[var(--border)] p-4 md:grid-cols-[1fr_120px_160px]" key={writer.id}>
          <div>
            <p className="font-semibold">{writer.displayName}</p>
            <p className="text-sm text-[var(--muted)]">@{writer.username}</p>
          </div>
          <p className="text-sm">{writer.role}</p>
          <button className="button-secondary min-h-9 px-3 text-sm" type="button">Manage</button>
        </div>
      ))}
    </div>
  );
}
