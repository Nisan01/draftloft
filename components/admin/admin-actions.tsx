"use client";
/** Buttons on the admin pages. Each calls one server action, then refreshes the page's data. */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { resolveReports, setStoryArchived, setStoryFeatured, setUserRole } from "@/app/actions/admin";

function useAct() {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError("");
    start(async () => {
      const res = await fn().catch(() => ({ ok: false, error: "Could not reach the server. Try again." }));
      if (!res.ok) setError(res.error ?? "Something went wrong.");
      router.refresh();
    });
  };
  return { busy, error, run };
}

const Err = ({ msg }: { msg: string }) =>
  msg ? (
    <span className="ad-err" role="alert">
      {msg}
    </span>
  ) : null;

export function ResolveButtons({ commentId, removed }: { commentId: string; removed: boolean }) {
  const { busy, error, run } = useAct();
  return (
    <div className="ad-acts">
      <button type="button" className="ac-btn" disabled={busy} onClick={() => run(() => resolveReports(commentId, "dismiss"))}>
        {removed ? "Close reports" : "Keep response"}
      </button>
      {!removed && (
        <button type="button" className="ac-btn ad-btn--danger" disabled={busy} onClick={() => run(() => resolveReports(commentId, "remove"))}>
          Remove response
        </button>
      )}
      <Err msg={error} />
    </div>
  );
}

const ROLES = [
  ["reader", "Reader"],
  ["writer", "Writer"],
  ["admin", "Admin"],
] as const;

export function RoleSelect({ userId, role, label }: { userId: string; role: string; label: string }) {
  const { busy, error, run } = useAct();
  const [pending, setPending] = useState<string | null>(null);
  return (
    <div className="ad-role">
      <select
        aria-label={`Role for ${label}`}
        value={pending ?? role}
        disabled={busy}
        onChange={(e) => {
          const next = e.target.value as (typeof ROLES)[number][0];
          // making someone an admin gives them this whole panel, so it asks first
          if (next === "admin") return setPending(next);
          run(() => setUserRole(userId, next));
        }}
      >
        {ROLES.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
      {pending && (
        <span className="ad-confirm">
          Give admin access?
          <button type="button" className="ad-textbtn ad-textbtn--strong" onClick={() => (setPending(null), run(() => setUserRole(userId, "admin")))}>
            Yes
          </button>
          <button type="button" className="ad-textbtn" onClick={() => setPending(null)}>
            Cancel
          </button>
        </span>
      )}
      <Err msg={error} />
    </div>
  );
}

export function StoryActions({ id, featured, archived }: { id: string; featured: boolean; archived: boolean }) {
  const { busy, error, run } = useAct();
  const [asking, setAsking] = useState(false);
  if (archived)
    return (
      <div className="ad-acts">
        <button type="button" className="ac-btn" disabled={busy} onClick={() => run(() => setStoryArchived(id, false))}>
          Put back
        </button>
        <Err msg={error} />
      </div>
    );
  return (
    <div className="ad-acts">
      <button type="button" className="ac-btn" aria-pressed={featured} disabled={busy} onClick={() => run(() => setStoryFeatured(id, !featured))}>
        {featured ? "Featured" : "Feature"}
      </button>
      {asking ? (
        <span className="ad-confirm">
          Take it off the site?
          <button type="button" className="ad-textbtn ad-textbtn--strong" onClick={() => (setAsking(false), run(() => setStoryArchived(id, true)))}>
            Unpublish
          </button>
          <button type="button" className="ad-textbtn" onClick={() => setAsking(false)}>
            Cancel
          </button>
        </span>
      ) : (
        <button type="button" className="ac-btn" disabled={busy} onClick={() => setAsking(true)}>
          Unpublish
        </button>
      )}
      <Err msg={error} />
    </div>
  );
}
