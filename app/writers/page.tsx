import Link from "next/link";
import { writers } from "@/lib/utils/mock-data";

export default function WritersPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <h1 className="text-4xl font-semibold">Writers</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {writers.map((writer) => (
          <Link className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5" href={`/writers/${writer.username}`} key={writer.id}>
            <h2 className="text-xl font-semibold">{writer.displayName}</h2>
            <p className="mt-3 leading-7 text-[var(--muted)]">{writer.bio}</p>
            <p className="mt-4 text-sm text-[var(--accent)]">{writer.followerCount.toLocaleString()} followers</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
