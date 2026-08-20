import Link from "next/link";

export function FreeForEveryone() {
  return (
    <section className="bg-[var(--foreground)] text-[var(--background)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-[0.9fr_1.1fr] md:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70">
            Free for everyone
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">
            No pricing page. No creator tax. No reader paywall.
          </h2>
        </div>
        <div className="flex flex-col justify-between gap-8">
          <p className="max-w-2xl text-lg leading-8 opacity-80">
            Draftloft is planned as a free publishing platform where people can read,
            write, highlight, react, comment, and grow a following without paying to
            participate. Free-tier service limits will be monitored by the team, not
            converted into reader friction.
          </p>
          <Link
            className="inline-flex min-h-11 w-fit items-center justify-center rounded-[8px] bg-[var(--background)] px-5 font-semibold text-[var(--foreground)]"
            href="/signup"
          >
            Create your free account
          </Link>
        </div>
      </div>
    </section>
  );
}
