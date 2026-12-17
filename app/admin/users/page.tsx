import Link from "next/link";
import { auth } from "@/auth";
import { RoleSelect } from "@/components/admin/admin-actions";
import { Chips, PageHead, Pager, SearchBox, day } from "@/components/admin/bits";
import { getUsers } from "@/lib/db/queries/admin";

type Props = { searchParams: Promise<{ q?: string; role?: string; page?: string }> };

export default async function AdminUsers({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const role = ["reader", "writer", "admin"].includes(sp.role ?? "") ? sp.role! : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ rows, total, pages }, session] = await Promise.all([getUsers({ q, role, page }), auth()]);
  const url = (o: { role?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const r = o.role ?? role;
    if (r) p.set("role", r);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const s = p.toString();
    return `/admin/users${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHead title="Users">
        <span className="ac-count">
          {total.toLocaleString("en-GB")} {total === 1 ? "account" : "accounts"}
        </span>
      </PageHead>
      <div className="ad-tools">
        <SearchBox q={q} placeholder="Name, username or email" hidden={{ role }} />
        <Chips
          current={role}
          items={[
            { label: "Everyone", value: "", href: url({ role: "", page: 1 }) },
            { label: "Readers", value: "reader", href: url({ role: "reader", page: 1 }) },
            { label: "Writers", value: "writer", href: url({ role: "writer", page: 1 }) },
            { label: "Admins", value: "admin", href: url({ role: "admin", page: 1 }) },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <p className="ad-empty">No accounts match.</p>
      ) : (
        <div className="ad-table" role="table" aria-label="Accounts">
          <div className="ad-tr ad-tr--head" role="row">
            <span role="columnheader">Account</span>
            <span role="columnheader">Joined</span>
            <span role="columnheader">Stories</span>
            <span role="columnheader">Responses</span>
            <span role="columnheader">Role</span>
          </div>
          {rows.map((u) => {
            const name = u.name ?? u.username ?? "Unnamed";
            return (
              <div className="ad-tr" role="row" key={u.id}>
                <span role="cell" className="ad-who">
                  <strong>{u.username ? <Link href={`/writers/${u.username}`}>{name}</Link> : name}</strong>
                  <span className="ad-meta">
                    {u.username ? `@${u.username}` : ""}
                    {u.email ? ` · ${u.email}` : ""}
                    {!u.canSignIn ? " · sample account" : ""}
                    {u.id === session?.user?.id ? " · you" : ""}
                  </span>
                </span>
                <span role="cell" className="ad-meta">
                  {day(u.createdAt)}
                </span>
                <span role="cell" className="ad-num">
                  {u.stories}
                </span>
                <span role="cell" className="ad-num">
                  {u.responses}
                </span>
                <span role="cell">
                  <RoleSelect userId={u.id} role={u.role} label={name} />
                </span>
              </div>
            );
          })}
        </div>
      )}
      <Pager page={page} pages={pages} href={(p) => url({ page: p })} />
    </>
  );
}
