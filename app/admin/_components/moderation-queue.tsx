import { reports } from "@/lib/utils/mock-data";

export function ModerationQueue() {
  return (
    <div className="mt-8 grid gap-3">
      {reports.map((report) => (
        <article className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4" key={report.id}>
          <p className="text-sm text-[var(--muted)]">{report.targetType}</p>
          <h2 className="mt-1 font-semibold">{report.reason}</h2>
          <div className="mt-4 flex gap-2">
            <button className="button-secondary min-h-9 px-3 text-sm" type="button">Dismiss</button>
            <button className="button-primary min-h-9 px-3 text-sm" type="button">Remove</button>
          </div>
        </article>
      ))}
    </div>
  );
}
