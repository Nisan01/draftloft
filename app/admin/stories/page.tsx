import Link from "next/link";
import { StoryActions } from "@/components/admin/admin-actions";
import { Chips, PageHead, Pager, SearchBox, day } from "@/components/admin/bits";
import { getStories } from "@/lib/db/queries/admin";

type Props = { searchParams: Promise<{ q?: string; show?: string; page?: string }> };

export default async function AdminStories({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const show = sp.show === "featured" || sp.show === "archived" ? sp.show : "published";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total, pages } = await getStories({ q, show, page });
  const url = (o: { show?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const s = o.show ?? show;
    if (s !== "published") p.set("show", s);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const str = p.toString();
    return `/admin/stories${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <PageHead title="Stories">
        <span className="ac-count">
          {total.toLocaleString("en-GB")} {total === 1 ? "story" : "stories"}
        </span>
      </PageHead>
      <div className="ad-tools">
        <SearchBox q={q} placeholder="Title or writer" hidden={{ show: show === "published" ? "" : show }} />
        <Chips
          current={show}
          items={[
            { label: "Published", value: "published", href: url({ show: "published", page: 1 }) },
            { label: "Featured", value: "featured", href: url({ show: "featured", page: 1 }) },
            { label: "Unpublished", value: "archived", href: url({ show: "archived", page: 1 }) },
          ]}
        />
      </div>
      <p className="ad-note">Featured stories lead Explore and their Room. Unpublishing hides a story everywhere; Put back restores it.</p>
      {rows.length === 0 ? (
        <p className="ad-empty">No stories match.</p>
      ) : (
        <ul className="ad-list">
          {rows.map((s) => (
            <li key={s.id} className="ad-row ad-row--story">
              <div>
                <p className="ad-title">{s.status === "published" ? <Link href={`/articles/${s.slug}`}>{s.title}</Link> : s.title}</p>
                <p className="ad-meta">
                  {s.authorUsername ? <Link href={`/writers/${s.authorUsername}`}>{s.author}</Link> : s.author}
                  {s.room ? ` · ${s.room}` : ""} · {day(s.publishedAt)} · {s.responses} {s.responses === 1 ? "response" : "responses"} · {s.reactions}{" "}
                  {s.reactions === 1 ? "reaction" : "reactions"}
                </p>
              </div>
              <StoryActions id={s.id} featured={s.featured} archived={s.status === "archived"} />
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pages={pages} href={(p) => url({ page: p })} />
    </>
  );
}
