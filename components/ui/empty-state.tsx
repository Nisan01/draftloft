export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--border)] p-8 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-[var(--muted)]">{body}</p>
    </div>
  );
}
