/** Quiet placeholder while an article loads: a title and a few text lines on the paper colour. */
export default function Loading() {
  const bar = "rounded-full bg-[var(--surface-strong)] motion-safe:animate-pulse";
  return (
    <main aria-busy="true" aria-label="Loading story" className="min-h-screen bg-[var(--background)] px-6 pt-32">
      <div className="mx-auto max-w-[38rem] space-y-4">
        <div className={`${bar} h-3 w-24`} />
        <div className={`${bar} h-10 w-11/12`} />
        <div className={`${bar} h-10 w-2/3`} />
        <div className="h-6" />
        {[100, 96, 98, 90, 94, 60].map((w, i) => (
          <div key={i} className={`${bar} h-3`} style={{ width: `${w}%` }} />
        ))}
      </div>
    </main>
  );
}
