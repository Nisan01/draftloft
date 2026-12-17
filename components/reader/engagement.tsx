"use client";
/**
 * Phase 3 in the reader: reactions under the story and the Responses thread.
 * Both read their data from `loadEngagement` (app/actions/engagement.ts), loaded by ReaderPage.
 */
import Link from "next/link";
import { useRef, useState } from "react";
import { deleteComment, postComment, reportComment } from "@/app/actions/comments";
import { setReaction } from "@/app/actions/engagement";
import type { CommentView } from "@/lib/db/queries/engagement";
import { COMMENT_MAX } from "@/lib/validations/comment";
import { REACTIONS, type ReactionId } from "@/lib/utils/constants";

export type Viewer = { id: string; role: string } | null;
export type ReactionState = { counts: Record<ReactionId, number>; mine: ReactionId[] };

/* ------------------------------------------------------------------ helpers */

export function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} ${Math.floor(s / 86400) === 1 ? "day" : "days"} ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function Face({ name, image, size = "m" }: { name: string; image: string | null; size?: "s" | "m" }) {
  const initials = (name || "?")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from Google/GitHub or our bucket
    <img className={`rd-face rd-face--${size}`} src={image} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span className={`rd-face rd-face--${size}`} aria-hidden="true">
      {initials}
    </span>
  );
}

/* ------------------------------------------------------------------ reactions */

export function Reactions({ slug, state, setState, signedIn, onSignIn, say }: { slug: string; state: ReactionState; setState: (s: ReactionState) => void; signedIn: boolean; onSignIn: () => void; say: (m: string) => void }) {
  const toggle = (id: ReactionId) => {
    if (!signedIn) return onSignIn();
    const on = !state.mine.includes(id);
    const before = state;
    setState({ counts: { ...state.counts, [id]: Math.max(0, state.counts[id] + (on ? 1 : -1)) }, mine: on ? [...state.mine, id] : state.mine.filter((m) => m !== id) });
    setReaction(slug, id, on)
      .then((r) => {
        if (!r.ok) throw new Error();
      })
      .catch(() => {
        setState(before);
        say("Could not save your reaction. Check your connection.");
      });
  };
  return (
    <div className="rd-react" role="group" aria-label="React to this story">
      {REACTIONS.map((r) => (
        <button key={r.id} type="button" className="rd-react__btn" aria-pressed={state.mine.includes(r.id)} onClick={() => toggle(r.id)}>
          {r.label}
          <span className="rd-react__tally">
            <span className="rd-react__e" aria-hidden="true">
              {r.emoji}
            </span>
            {state.counts[r.id] > 0 && <span className="rd-react__n">{state.counts[r.id]}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ composer */

function Composer({ onPost, placeholder, autoFocus, onCancel, submitLabel = "Respond" }: { onPost: (text: string) => Promise<string | null>; placeholder: string; autoFocus?: boolean; onCancel?: () => void; submitLabel?: string }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const grow = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  const left = COMMENT_MAX - text.length;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || text.trim().length < 2) return;
    setBusy(true);
    setError("");
    const err = await onPost(text).catch(() => "Could not post right now. Check your connection.");
    setBusy(false);
    if (err) return setError(err);
    setText("");
    requestAnimationFrame(grow);
  };
  return (
    <form className="rd-compose" onSubmit={submit}>
      <textarea
        ref={ref}
        rows={2}
        value={text}
        maxLength={COMMENT_MAX}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => (setText(e.target.value), grow())}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
          if (e.key === "Escape" && onCancel) onCancel();
        }}
      />
      <div className="rd-compose__foot">
        {error ? (
          <span className="rd-compose__err" role="alert">
            {error}
          </span>
        ) : (
          left < 200 && <span className="rd-compose__left">{left} left</span>
        )}
        {onCancel && (
          <button type="button" className="rd-textbtn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="ac-btn ac-btn--solid rd-compose__go" disabled={busy || text.trim().length < 2}>
          {busy ? "Posting" : submitLabel}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ one response */

type Ask = null | { id: string; kind: "remove" | "report" };

function Response({
  c,
  viewer,
  storyAuthorId,
  ask,
  setAsk,
  onReply,
  onRemove,
  onReport,
}: {
  c: CommentView;
  viewer: Viewer;
  storyAuthorId: string;
  ask: Ask;
  setAsk: (a: Ask) => void;
  onReply?: () => void;
  onRemove: () => void;
  onReport: () => void;
}) {
  if (c.removed)
    return (
      <article className="rd-c rd-c--gone">
        <p>This response was removed.</p>
      </article>
    );
  const mine = viewer?.id === c.author.id;
  const canRemove = !!viewer && (mine || viewer.id === storyAuthorId || viewer.role === "admin");
  const canReport = !!viewer && !mine;
  const asking = ask?.id === c.id ? ask.kind : null;
  const name = c.author.username ? (
    <Link href={`/writers/${c.author.username}`} className="rd-c__name">
      {c.author.name}
    </Link>
  ) : (
    <span className="rd-c__name">{c.author.name}</span>
  );
  return (
    <article className="rd-c" id={`r-${c.id}`}>
      <header className="rd-c__head">
        <Face name={c.author.name} image={c.author.image} size="s" />
        {name}
        {c.isStoryAuthor && <span className="rd-c__badge">Writer</span>}
        <time className="rd-c__when" dateTime={c.createdAt} title={new Date(c.createdAt).toLocaleString("en-GB")}>
          {ago(c.createdAt)}
        </time>
      </header>
      <p className="rd-c__body">{c.body}</p>
      {asking ? (
        <div className="rd-c__ask" role="group">
          <span>{asking === "remove" ? "Remove this response?" : "Report this response to the Draftloft team?"}</span>
          <button type="button" className="rd-textbtn rd-textbtn--strong" onClick={asking === "remove" ? onRemove : onReport}>
            {asking === "remove" ? "Remove" : "Report"}
          </button>
          <button type="button" className="rd-textbtn" onClick={() => setAsk(null)}>
            Keep
          </button>
        </div>
      ) : (
        (onReply || canRemove || canReport) && (
          <div className="rd-c__acts">
            {onReply && (
              <button type="button" className="rd-textbtn" onClick={onReply}>
                Reply
              </button>
            )}
            {canRemove && (
              <button type="button" className="rd-textbtn" onClick={() => setAsk({ id: c.id, kind: "remove" })}>
                Remove
              </button>
            )}
            {canReport && (
              <button type="button" className="rd-textbtn" onClick={() => setAsk({ id: c.id, kind: "report" })}>
                Report
              </button>
            )}
          </div>
        )
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ thread */

export function Responses({
  slug,
  comments,
  setComments,
  viewer,
  storyAuthorId,
  onSignIn,
  say,
  loaded,
}: {
  slug: string;
  comments: CommentView[];
  setComments: (c: CommentView[]) => void;
  viewer: Viewer;
  storyAuthorId: string;
  onSignIn: () => void;
  say: (m: string) => void;
  loaded: boolean;
}) {
  const [replyTo, setReplyTo] = useState<null | { thread: string; target: string; name: string }>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const top = comments.filter((c) => !c.parentId);
  const repliesOf = (id: string) => comments.filter((c) => c.parentId === id);
  const live = comments.filter((c) => !c.removed).length;

  const post = async (text: string, parentId?: string) => {
    const res = await postComment(slug, text, parentId ?? null);
    if (res.ok) {
      setComments(res.comments);
      setReplyTo(null);
      return null;
    }
    if (res.signIn) {
      onSignIn();
      return null;
    }
    return res.error ?? "Could not post right now.";
  };
  const remove = async (id: string) => {
    setAsk(null);
    const res = await deleteComment(id).catch(() => null);
    if (res?.ok) {
      setComments(res.comments);
      say("Response removed");
    } else say(res && !res.ok && res.error ? res.error : "Could not remove it. Check your connection.");
  };
  const report = async (id: string) => {
    setAsk(null);
    const res = await reportComment(id, "").catch(() => null);
    say(res?.ok ? "Thanks. The team will take a look." : "Could not send the report.");
  };

  return (
    <section id="responses" className="rd-resp" aria-labelledby="rd-resp-t">
      <h2 id="rd-resp-t">
        Responses {live > 0 && <span className="rd-resp__n">{live}</span>}
      </h2>

      {viewer ? (
        <Composer placeholder="What did this story leave you with?" onPost={(t) => post(t)} />
      ) : (
        <p className="rd-resp__signin">
          <button type="button" className="ac-btn" onClick={onSignIn}>
            Sign in to respond
          </button>
        </p>
      )}

      {loaded && top.length === 0 && <p className="rd-resp__empty">No responses yet.</p>}

      <ol className="rd-thread">
        {top.map((c) => {
          const replies = repliesOf(c.id);
          return (
            <li key={c.id}>
              <Response
                c={c}
                viewer={viewer}
                storyAuthorId={storyAuthorId}
                ask={ask}
                setAsk={setAsk}
                onReply={!c.removed ? () => (viewer ? setReplyTo(replyTo?.target === c.id ? null : { thread: c.id, target: c.id, name: c.author.name }) : onSignIn()) : undefined}
                onRemove={() => remove(c.id)}
                onReport={() => report(c.id)}
              />
              {(replies.length > 0 || replyTo?.thread === c.id) && (
                <ol className="rd-thread rd-thread--replies">
                  {replies.map((r) => (
                    <li key={r.id}>
                      <Response
                        c={r}
                        viewer={viewer}
                        storyAuthorId={storyAuthorId}
                        ask={ask}
                        setAsk={setAsk}
                        onReply={() => (viewer ? setReplyTo({ thread: c.id, target: r.id, name: r.author.name }) : onSignIn())}
                        onRemove={() => remove(r.id)}
                        onReport={() => report(r.id)}
                      />
                    </li>
                  ))}
                  {replyTo?.thread === c.id && (
                    <li>
                      <Composer key={replyTo.target} autoFocus placeholder={`Reply to ${replyTo.name}`} submitLabel="Reply" onCancel={() => setReplyTo(null)} onPost={(t) => post(t, replyTo.target)} />
                    </li>
                  )}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
