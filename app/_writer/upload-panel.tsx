export function UploadPanel() {
  return (
    <section className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="font-semibold">Media</h2>
      <div className="mt-4 rounded-[8px] border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
        Cover and inline image uploads will use UploadThing.
      </div>
    </section>
  );
}
