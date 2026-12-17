import Link from "next/link";
import { ResolveButtons } from "@/components/admin/admin-actions";
import { Chips, PageHead, day } from "@/components/admin/bits";
import { getReportGroups } from "@/lib/db/queries/admin";

type Props = { searchParams: Promise<{ state?: string }> };

export default async function ModerationPage({ searchParams }: Props) {
  const state = (await searchParams).state === "resolved" ? "resolved" : "open";
  const groups = await getReportGroups(state);
  return (
    <>
      <PageHead title="Moderation">
        <Chips
          current={state}
          items={[
            { label: "Waiting", value: "open", href: "/admin/moderation" },
            { label: "Resolved", value: "resolved", href: "/admin/moderation?state=resolved" },
          ]}
        />
      </PageHead>
      {groups.length === 0 ? (
        <p className="ad-empty">{state === "open" ? "Nothing to review. When readers report a response, it appears here." : "No reports have been resolved yet."}</p>
      ) : (
        <ul className="ad-list">
          {groups.map((g) => (
            <li key={g.commentId} className="ad-card">
              <div className="ad-card__top">
                <span className="ad-count">
                  {g.reports} {g.reports === 1 ? "report" : "reports"}
                </span>
                <span className="ad-meta">Last reported {day(g.lastReported)}</span>
                {g.removed && <span className="ad-tag">Removed</span>}
              </div>
              <blockquote className="ad-quote ad-quote--full">{g.body}</blockquote>
              <p className="ad-meta">
                {g.authorUsername ? <Link href={`/writers/${g.authorUsername}`}>{g.authorName ?? g.authorUsername}</Link> : g.authorName} on{" "}
                <Link href={`/articles/${g.slug}#r-${g.commentId}`}>{g.title}</Link> · {day(g.commentAt)}
              </p>
              {g.reasons.length > 0 && <p className="ad-meta">Reasons: {g.reasons.join("; ")}</p>}
              {state === "open" ? (
                <ResolveButtons commentId={g.commentId} removed={g.removed} />
              ) : (
                <p className="ad-meta">
                  {g.resolution === "removed" ? "Removed" : "Kept"} {g.resolvedBy ? `by ${g.resolvedBy} ` : ""}on {day(g.resolvedAt)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
