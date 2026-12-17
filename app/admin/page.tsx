import Link from "next/link";
import { Stat, PageHead } from "@/components/admin/bits";
import { getOverview, getReportGroups } from "@/lib/db/queries/admin";

const week = (n: number) => (n > 0 ? `+${n.toLocaleString("en-GB")} in the last 7 days` : "None in the last 7 days");

export default async function AdminOverview() {
  const [o, open] = await Promise.all([getOverview(), getReportGroups("open", 3)]);
  return (
    <>
      <PageHead title="Overview" />
      <section className="ad-stats" aria-label="Platform numbers">
        <Stat label="Accounts" value={o.users} delta={week(o.usersWeek)} href="/admin/users" />
        <Stat label="Writers" value={o.writers} delta={`${o.admins} ${o.admins === 1 ? "admin" : "admins"}`} href="/admin/users?role=writer" />
        <Stat label="Published stories" value={o.stories} delta={week(o.storiesWeek)} href="/admin/stories" />
        <Stat label="Responses" value={o.responses} delta={week(o.responsesWeek)} />
        <Stat label="Reactions" value={o.reactions} />
        <Stat label="Responses reported" value={o.openReports} delta={o.openReports ? "Waiting for review" : "Nothing to review"} href="/admin/moderation" />
      </section>

      <section className="ad-sec" aria-labelledby="ad-attn">
        <div className="ad-sec__head">
          <h2 id="ad-attn">Needs attention</h2>
          {open.length > 0 && (
            <Link className="ex-more" href="/admin/moderation">
              Open moderation
            </Link>
          )}
        </div>
        {open.length === 0 ? (
          <p className="ad-empty">No reported responses. Reports from readers will appear here.</p>
        ) : (
          <ul className="ad-list">
            {open.map((g) => (
              <li key={g.commentId} className="ad-row">
                <p className="ad-quote">{g.body}</p>
                <p className="ad-meta">
                  {g.reports} {g.reports === 1 ? "report" : "reports"} · by {g.authorName ?? g.authorUsername} on <Link href={`/articles/${g.slug}#r-${g.commentId}`}>{g.title}</Link>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
