"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SiteHeader } from "@/components/site/header";
import { roomColor, roomSlug, type Story } from "@/components/explore/content";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";
import { READING_FONTS, READING_TEXTURES, readingFontVars } from "@/lib/theme/reading-fonts";
import type { Article, Block } from "./article-data";
import { importLocalData, loadReaderState, saveHighlights, savePreferences, saveProgress, setBookmark } from "@/app/actions/reader";
import type { CommentView, Engagement } from "@/lib/db/queries/engagement";
import { FollowButton } from "@/components/writers/follow-button";
import { Face, Reactions, Responses, type ReactionState, type Viewer } from "./engagement";
import {
  DEFAULT_LAYOUT,
  DEFAULT_PREFS,
  HIGHLIGHT_COLORS,
  importLocalOnce,
  loadLayout,
  loadPrefs,
  saveLayout,
  savePrefs,
  type Highlight,
  type Layout,
  type ReadingPrefs,
 cleanPrefs } from "./store";
import "../landing/landing.css";
import "../explore/explore.css";
import "../account/account.css";
import "./reader.css";

gsap.registerPlugin(useGSAP);

type Panel = null | "display" | "notes";
type Pop = null | { x: number; y: number; kind: "new"; block: number; start: number; end: number; text: string } | { x: number; y: number; kind: "edit"; id: string };

/* ------------------------------------------------------------------ icons */

const I = {
  back: <path d="M15 6l-6 6 6 6" />,
  edit: <path d="M11 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M18.4 2.6a2 2 0 0 1 2.9 2.9L12 14.8l-4 1 1-4z" />,
  bookmark: <path d="M6.5 4.5h11v15l-5.5-4-5.5 4z" />,
  marker: <path d="M5 19h6M14.5 5.5l4 4L10 18H6v-4z" />,
  type: <path d="M4 18 9 6l5 12M5.8 14h6.4M15 18v-6.5a2.5 2.5 0 0 1 5 0V18M15 14.5h5" />,
  focus: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  copy: <path d="M9 9h10v10H9zM5 15V5h10" />,
  trash: <path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V4.5h5V7" />,
  talk: <path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z" />,
  // a quill: the feather, its shaft, notches in the vane, and a line of ink under the nib
  // a quill, drawn on a 512 grid like the picture it follows: jagged vane, shaft with ticks, nib, ink line
  tools: (
    <g transform="scale(0.046875)" strokeWidth="21">
      <path d="M478 14 L276 60 L240 112 L222 98 L196 124 M168 152 L118 186 M98 196 L68 240 L72 296 L50 286 L50 330 L80 384 M80 384 L170 370 Q240 340 268 300 L206 292 L232 274 L326 248 Q360 160 418 70 M440 46 L466 26 M330 86 Q160 210 44 476 M266 152 H292 M176 190 V216 M118 326 H146 M74 390 L128 384 L150 408 M84 452 C120 426 160 432 200 452 S292 476 332 466 M372 470 H480" />
    </g>
  ),
};
function Icon({ name, filled = false }: { name: keyof typeof I; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {I[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------ text with highlights */

function Marked({ text, hls, onMark }: { text: string; hls: Highlight[]; onMark: (id: string, el: HTMLElement) => void }) {
  if (!hls.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const h of [...hls].sort((a, b) => a.start - b.start)) {
    if (h.start < at) continue;
    if (h.start > at) out.push(text.slice(at, h.start));
    out.push(
      <mark
        key={h.id}
        data-hl={h.id}
        style={{ background: h.color }}
        tabIndex={0}
        onClick={(e) => onMark(h.id, e.currentTarget)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onMark(h.id, e.currentTarget))}
      >
        {text.slice(h.start, h.end)}
      </mark>,
    );
    at = h.end;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}

/* ------------------------------------------------------------------ segmented control */

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="rd-field">
      <legend>{label}</legend>
      <div className="rd-seg">
        {options.map(([v, name]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ page */

export function ReaderPage({ article, more }: { article: Article; more: Story[] }) {
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const barFill = useRef<HTMLSpanElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);

  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_PREFS);
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT);
  const [saved, setSaved] = useState(false);
  const [hls, setHls] = useState<Highlight[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [focus, setFocus] = useState(false);
  const [tools, setTools] = useState(false); // the reading tools rail on the right, open on hover or tap
  const railPress = useRef<"open" | "close" | null>(null); // a mouse click keeps the menu open; a tap toggles it
  const railTimer = useRef(0);
  const [pop, setPop] = useState<Pop>(null);
  const [toast, setToast] = useState("");
  // Visitors read everything; saving (bookmarks, highlights, progress, look) needs an account.
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();
  const toLogin = useCallback(() => router.push(`/login?callbackUrl=${encodeURIComponent(`/articles/${article.slug}`)}`), [router, article.slug]);

  /* Phase 3: responses, reactions and following the writer (visitors see them too) */
  const [eng, setEng] = useState<null | { viewer: Viewer; authorId: string; following: boolean }>(null);
  const [reacts, setReacts] = useState<ReactionState | null>(null);
  const [comments, setComments] = useState<CommentView[]>([]);
  useEffect(() => {
    let live = true;
    fetch(`/api/engagement/${encodeURIComponent(article.slug)}`, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Engagement>) : null))
      .then((e) => {
        if (!live || !e) return;
        setEng({ viewer: e.viewer, authorId: e.authorId, following: e.following });
        setReacts(e.reactions);
        setComments(e.comments);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [article.slug]);
  const responseCount = comments.filter((c) => !c.removed).length;

  /* load: look + layout from this browser first (instant), then the user's data from the database */
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after hydration */
    const localPrefs = loadPrefs();
    const localLayout = loadLayout();
    setPrefs(localPrefs);
    setLayout(localLayout);
    /* eslint-enable react-hooks/set-state-in-effect */
    let live = true;
    (async () => {
      const st = await loadReaderState(article.slug).catch(() => null);
      if (!live || !st) return;
      setSignedIn(st.signedIn);
      if (!st.signedIn) return; // keep this browser's look; nothing to load
      // anything this browser saved before accounts existed moves into the account once
      await importLocalOnce(async (d) => {
        if (!(await importLocalData(d)).ok) throw new Error("not imported");
      });
      setSaved(st.saved);
      setHls(st.highlights);
      if (st.prefs) {
        const p = cleanPrefs(st.prefs as Partial<ReadingPrefs>, localPrefs);
        setPrefs(p);
        savePrefs(p);
      }
      if (st.layout) {
        const l = { ...localLayout, ...(st.layout as Partial<Layout>) };
        setLayout(l);
        saveLayout(l);
      }
      // first visit since Phase 2: keep the look this browser already had
      if (!st.prefs || !st.layout) void savePreferences({ prefs: st.prefs ? undefined : localPrefs, layout: st.layout ? undefined : localLayout });
    })();
    return () => {
      live = false;
    };
  }, [article.slug]);

  const say = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? "" : t)), 1800);
  }, []);

  const updatePrefs = (p: Partial<ReadingPrefs>) => {
    const next = { ...prefs, ...p };
    setPrefs(next);
    savePrefs(next);
    if (signedIn) void savePreferences({ prefs: next });
  };
  const updateLayout = (l: Partial<Layout>) => {
    const next = { ...layout, ...l };
    setLayout(next);
    saveLayout(next);
    if (signedIn) void savePreferences({ layout: next });
  };
  // Bookmark: flip the icon straight away, then tell the database; undo if that fails.
  const toggleSaved = useCallback(() => {
    if (!signedIn) return toLogin();
    const on = !saved;
    setSaved(on);
    say(on ? "Saved to your account" : "Removed from saved");
    setBookmark(article.slug, on).catch(() => {
      setSaved(!on);
      say("Could not save. Check your connection.");
    });
  }, [saved, article.slug, say, signedIn, toLogin]);
  // Highlights: show the change straight away, then send this story's full list to the database.
  const commitHls = (list: Highlight[]) => {
    setHls(list);
    if (!signedIn) return say("Sign in to keep your highlights");
    saveHighlights(article.slug, list).catch(() => say("Could not save your highlight. Check your connection."));
  };

  /* reading progress: remember how far down the story the reader is (sent every few seconds) */
  const progressRef = useRef(0);
  useEffect(() => {
    if (!signedIn) return;
    let sent = 0;
    const send = () => {
      const p = Math.round(progressRef.current * 100) / 100;
      if (p - sent < 0.03 && !(p >= 0.98 && sent < 0.98)) return;
      sent = p;
      void saveProgress(article.slug, p).catch(() => {});
    };
    const id = window.setInterval(send, 5000);
    const onHide = () => document.visibilityState === "hidden" && send();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      send(); // leaving the story
    };
  }, [article.slug, signedIn]);

  /* header shade, reading progress, tuck bars away while scrolling down */
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      headerRef.current?.classList.toggle("is-scrolled", y > 8);
      root.current?.classList.toggle("rd--scrolled", y > 8);
      const body = bodyRef.current;
      if (body) {
        const r = body.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        const p = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(1, total)));
        if (barFill.current) barFill.current.style.transform = `scaleX(${p})`;
        progressRef.current = Math.max(progressRef.current, p);
        if (leftRef.current) {
          const mins = Math.max(1, Math.ceil((1 - p) * article.minutes));
          leftRef.current.textContent = p >= 0.99 ? "Finished" : `${mins} min left`;
        }
      }
      root.current?.classList.toggle("rd--tuck", y > last + 2 && y > 320);
      if (y < last - 2) root.current?.classList.remove("rd--tuck");
      last = y;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
      setPop(null);
    };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [article.minutes]);

  /* keyboard: F focus, B bookmark, Esc closes */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (pop) setPop(null);
        else if (panel) setPanel(null);
        else if (focus) setFocus(false);
      } else if (e.key === "f" || e.key === "F") {
        setPanel(null);
        setFocus((v) => !v);
      } else if (e.key === "b" || e.key === "B") toggleSaved();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pop, panel, focus, toggleSaved]);

  /* selecting text inside one paragraph offers the highlight menu */
  const onSelect = () => {
    window.setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      const el = (n: Node) => (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest<HTMLElement>("[data-b]");
      const a = el(range.startContainer);
      if (!a || a !== el(range.endContainer)) return;
      const pre = document.createRange();
      pre.selectNodeContents(a);
      pre.setEnd(range.startContainer, range.startOffset);
      // snap to whole words so a highlight never cuts a word in half
      const full = a.textContent ?? "";
      let start = pre.toString().length;
      let end = start + range.toString().length;
      while (start > 0 && /\S/.test(full[start - 1])) start--;
      while (end < full.length && /\S/.test(full[end])) end++;
      while (start < end && /\s/.test(full[start])) start++;
      while (end > start && /\s/.test(full[end - 1])) end--;
      if (end - start < 2) return;
      const rect = range.getBoundingClientRect();
      setPop({ kind: "new", x: rect.left + rect.width / 2, y: rect.top, block: Number(a.dataset.b), start, end, text: full.slice(start, end) });
    }, 0);
  };

  const addHighlight = (color: string) => {
    if (pop?.kind !== "new") return;
    const keep = hls.filter((h) => h.block !== pop.block || h.end <= pop.start || h.start >= pop.end);
    commitHls([...keep, { id: `${pop.block}-${pop.start}-${pop.end}`, block: pop.block, start: pop.start, end: pop.end, color, text: pop.text }]);
    window.getSelection()?.removeAllRanges();
    setPop(null);
  };
  const openMark = (id: string, node: HTMLElement) => {
    const r = node.getBoundingClientRect();
    setPop({ kind: "edit", id, x: r.left + r.width / 2, y: r.top });
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(`"${text}" (${article.title}, ${article.author})`);
      say("Quote copied");
    } catch {}
    window.getSelection()?.removeAllRanges();
    setPop(null);
  };
  const jumpTo = (id: string) => {
    setPanel(null);
    const m = root.current?.querySelector<HTMLElement>(`[data-hl="${id}"]`);
    if (!m) return;
    m.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    m.classList.remove("is-flash");
    void m.offsetWidth;
    m.classList.add("is-flash");
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".rd-head > *", { y: 22, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 });
        gsap.from(".rd-cover", { opacity: 0, y: 16, duration: 1.1, ease: "power3.out", delay: 0.15 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const css = palettes[prefs.palette].css;
  const family = READING_FONTS.find((f) => f.id === prefs.font)!.family;
  const editing = pop?.kind === "edit" ? hls.find((h) => h.id === pop.id) : undefined;
  let imgIndex = 0;
  // a subtitle the writer typed (or a seeded story's tagline); none at all when they left it empty
  const dek = article.dek === undefined ? article.taste : article.dek;

  const renderBlock = (b: Block, i: number) => {
    const mine = hls.filter((h) => h.block === i);
    switch (b.type) {
      case "h2":
        return <h2 key={i}>{b.text}</h2>;
      case "quote":
        return (
          <blockquote key={i} data-b={i}>
            <Marked text={b.text} hls={mine} onMark={openMark} />
          </blockquote>
        );
      case "img": {
        const side = imgIndex++ % 2 === 0 ? "r" : "l";
        return (
          <figure key={i} className="rd-fig" data-side={side} data-size={b.size}>
            {/* eslint-disable-next-line @next/next/no-img-element -- story image */}
            <img src={b.src} alt={b.caption} loading="lazy" />
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        );
      }
      default:
        return (
          <p key={i} data-b={i}>
            <Marked text={b.text} hls={mine} onMark={openMark} />
          </p>
        );
    }
  };

  return (
    <div
      ref={root}
      className={`landing explore reader rd--pill ${readingFontVars} ${focus ? "rd--focus" : ""}`}
      style={{ ...(css as React.CSSProperties), ["--room" as string]: roomColor(article.room) }}
    >
      <SiteHeader headerRef={headerRef} />

      {/* how far through the story you are: a thin line along the top of the window */}
      <span className="rd-progress rd-progress--top" aria-hidden="true">
        <span ref={barFill} />
      </span>

      {/* reading tools: a small round button on the right edge; hover or tap fans the tools out round it */}
      <div
        className={`rd-rail ${tools ? "is-open" : ""}`}
        inert={focus}
        onMouseEnter={() => {
          window.clearTimeout(railTimer.current);
          setTools(true);
        }}
        onMouseLeave={() => {
          railTimer.current = window.setTimeout(() => setTools(false), 160);
        }}
        onFocus={() => setTools(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setTools(false)}
        onKeyDown={(e) => e.key === "Escape" && setTools(false)}
      >
        <div className="rd-rail__box" id="rd-rail-menu">
          {/* minutes left, kept for screen readers; the progress line at the top shows it visually */}
          <span className="rd-left sr-only" ref={leftRef} aria-live="off">
            {article.minutes} min read
          </span>
          <div className="rd-rail__items" role="toolbar" aria-label="Reading tools" inert={!tools}>
            <Link className="rd-rail__item" style={{ ["--k" as string]: 0 }} href={`/rooms/${roomSlug(article.room)}`}>
              <Icon name="back" />
              <span>Back to {article.room}</span>
            </Link>
            <button type="button" className="rd-rail__item" style={{ ["--k" as string]: 1 }} aria-pressed={panel === "notes"} onClick={() => (setTools(false), setPanel(panel === "notes" ? null : "notes"))}>
              <Icon name="marker" />
              <span>Your highlights</span>
              {hls.length > 0 && <span className="rd-rail__n">{hls.length}</span>}
            </button>
            <a className="rd-rail__item" style={{ ["--k" as string]: 2 }} href="#responses" onClick={() => setTools(false)}>
              <Icon name="talk" />
              <span>Responses</span>
              {responseCount > 0 && <span className="rd-rail__n">{responseCount}</span>}
            </a>
            <button type="button" className="rd-rail__item" style={{ ["--k" as string]: 3 }} aria-pressed={saved} onClick={toggleSaved}>
              <Icon name="bookmark" filled={saved} />
              <span>{saved ? "Saved" : "Save story"}</span>
            </button>
            <button type="button" className="rd-rail__item" style={{ ["--k" as string]: 4 }} aria-pressed={panel === "display"} onClick={() => (setTools(false), setPanel(panel === "display" ? null : "display"))}>
              <Icon name="type" />
              <span>Reading style</span>
            </button>
            <button type="button" className="rd-rail__item" style={{ ["--k" as string]: 5 }} onClick={() => (setPanel(null), setTools(false), setFocus(true))}>
              <Icon name="focus" />
              <span>Focus</span>
            </button>
          </div>
        </div>
        <button type="button" className="rd-rail__toggle" aria-expanded={tools} aria-controls="rd-rail-menu" aria-label="Reading tools" onPointerDown={(e) => (railPress.current = e.pointerType === "mouse" || !tools ? "open" : "close")}
          onClick={() => {
            setTools(railPress.current !== "close");
            railPress.current = null;
          }}
        >
          <Icon name="tools" />
        </button>
      </div>

      <main className="rd-page tex" data-texture={prefs.texture}>
        {prefs.grain !== "off" && <span className="grain" data-grain={prefs.grain} aria-hidden="true" />}
        <article
          className="rd-article"
          data-align={layout.align}
          data-width={layout.width}
          data-leading={layout.leading}
          data-images={layout.images}
          data-size={prefs.size}
          style={{ ["--rd-font" as string]: family }}
        >
          <header className="rd-head">
            <Link className="rd-room" href={`/rooms/${roomSlug(article.room)}`}>
              {article.room}
            </Link>
            <div className="rd-titlerow">
              <h1>{article.title}</h1>
              {/* your own story: a small way back into the writer */}
              {eng?.viewer && eng.viewer.id === eng.authorId && (
                <Link className="rd-edit" href={`/write?edit=${encodeURIComponent(article.slug)}`} aria-label="Edit this story" title="Edit this story">
                  <Icon name="edit" />
                  <span>Edit</span>
                </Link>
              )}
            </div>
            {dek && <p className="rd-dek">{dek}</p>}
            <p className="rd-byline">
              {article.authorImage ? (
                <Face name={article.author} image={article.authorImage} />
              ) : (
                <span className="rd-avatar" aria-hidden="true">
                  {article.author
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
              )}
              <span>
                <strong>{article.authorUsername ? <Link href={`/writers/${article.authorUsername}`}>{article.author}</Link> : article.author}</strong>
                <span className="rd-meta">
                  {article.published} · {article.minutes} min read
                </span>
              </span>
              {eng && eng.viewer?.id !== eng.authorId && <FollowButton key={String(eng.following)} className="rd-follow" writerId={eng.authorId} initial={eng.following} />}
            </p>
          </header>

          {layout.images !== "off" && (
            <figure className="rd-cover">
              {/* eslint-disable-next-line @next/next/no-img-element -- local dummy photos */}
              <img src={article.image} alt="" />
            </figure>
          )}

          <div className="rd-body" ref={bodyRef} onMouseUp={onSelect} onTouchEnd={onSelect} onKeyUp={(e) => e.shiftKey && onSelect()}>
            {article.blocks.map(renderBlock)}
          </div>

          <footer className="rd-end">
            <span className="rd-fin" aria-hidden="true">
              ❦
            </span>
            {reacts && <Reactions slug={article.slug} state={reacts} setState={setReacts} signedIn={!!eng?.viewer} onSignIn={toLogin} say={say} />}
            <div className="rd-end__actions">
              <button type="button" className="ac-btn ac-btn--solid" onClick={toggleSaved} aria-pressed={saved}>
                <Icon name="bookmark" filled={saved} />
                {saved ? "Saved" : "Save for later"}
              </button>
              <Link className="ac-btn" href="/account#highlights">
                Your highlights
              </Link>
            </div>
          </footer>

          <div inert={focus} className="rd-resp-wrap">
            <Responses
              slug={article.slug}
              comments={comments}
              setComments={setComments}
              viewer={eng?.viewer ?? null}
              storyAuthorId={eng?.authorId ?? ""}
              onSignIn={toLogin}
              say={say}
              loaded={!!eng}
            />
          </div>
        </article>

        {more.length > 0 && (
          <section className="rd-more" aria-labelledby="rd-more-t" inert={focus}>
            <h2 id="rd-more-t">More from {article.room}</h2>
            <div className="rd-more__grid">
              {more.map((s) => (
                <Link key={s.slug} href={`/articles/${s.slug}`} className="rd-card">
                  {s.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- local dummy photos
                    <img src={s.image} alt="" loading="lazy" />
                  ) : (
                    <span className="rd-card__blank" />
                  )}
                  <span className="rd-card__t">{s.title}</span>
                  <span className="rd-meta">
                    {s.author} · {s.minutes} min
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* leave focus mode */}
      {focus && (
        <button type="button" className="rd-exit" onClick={() => setFocus(false)}>
          <Icon name="close" />
          Show panels
        </button>
      )}

      {/* highlight menu */}
      {pop && (
        <div className="rd-pop" role="toolbar" aria-label="Highlight" style={{ left: pop.x, top: pop.y }} onMouseDown={(e) => e.preventDefault()}>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="rd-dot"
              style={{ background: c.value }}
              aria-label={`Highlight ${c.name}`}
              aria-pressed={editing?.color === c.value}
              onClick={() => (pop.kind === "new" ? addHighlight(c.value) : (commitHls(hls.map((h) => (h.id === pop.id ? { ...h, color: c.value } : h))), setPop(null)))}
            />
          ))}
          <span className="rd-pop__sep" />
          <button type="button" className="rd-pop__btn" onClick={() => copy(pop.kind === "new" ? pop.text : (editing?.text ?? ""))} aria-label="Copy quote">
            <Icon name="copy" />
          </button>
          {pop.kind === "edit" && (
            <button type="button" className="rd-pop__btn" onClick={() => (commitHls(hls.filter((h) => h.id !== pop.id)), setPop(null))} aria-label="Remove highlight">
              <Icon name="trash" />
            </button>
          )}
        </div>
      )}

      {/* side panel */}
      <div className={`rd-scrim ${panel ? "is-open" : ""}`} onClick={() => setPanel(null)} aria-hidden="true" />
      <aside className={`rd-panel ${panel ? "is-open" : ""}`} aria-label={panel === "notes" ? "Your highlights" : "Reading settings"} inert={!panel}>
        <div className="rd-panel__head">
          <h2>{panel === "notes" ? "Highlights" : "Reading settings"}</h2>
          <button type="button" className="rd-tool" onClick={() => setPanel(null)} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        {panel === "notes" ? (
          hls.length ? (
            <ul className="rd-notes">
              {[...hls]
                .sort((a, b) => a.block - b.block || a.start - b.start)
                .map((h) => (
                  <li key={h.id}>
                    <button type="button" className="rd-note" onClick={() => jumpTo(h.id)}>
                      <mark style={{ background: h.color }}>{h.text}</mark>
                    </button>
                    <button type="button" className="rd-note__rm" onClick={() => commitHls(hls.filter((x) => x.id !== h.id))} aria-label="Remove highlight">
                      <Icon name="trash" />
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="rd-empty">Select any sentence in the story to highlight it. Your highlights stay here and on your account.</p>
          )
        ) : (
          <div className="rd-settings">
            <fieldset className="rd-field">
              <legend>Colour</legend>
              <div className="ac-swatches">
                {(Object.keys(palettes) as PaletteName[]).map((name) => (
                  <button key={name} type="button" className="ac-swatch" aria-pressed={prefs.palette === name} onClick={() => updatePrefs({ palette: name })}>
                    <span style={{ background: palettes[name].css["--background"], color: palettes[name].css["--foreground"], borderColor: palettes[name].css["--border"] }}>Aa</span>
                    {palettes[name].label}
                  </button>
                ))}
              </div>
            </fieldset>

            <Seg label="Text size" value={prefs.size} options={[["s", "Small"], ["m", "Medium"], ["l", "Large"]]} onChange={(size) => updatePrefs({ size })} />

            <fieldset className="rd-field">
              <legend>Typeface</legend>
              <div className="ac-fonts">
                {READING_FONTS.map((f) => (
                  <button key={f.id} type="button" className="ac-font" aria-pressed={prefs.font === f.id} onClick={() => updatePrefs({ font: f.id })}>
                    <span className="ac-font__aa" style={{ fontFamily: f.family }}>
                      Ag
                    </span>
                    <span className="ac-font__name">{f.name}</span>
                    <span className="ac-font__note">{f.note}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <Seg label="Alignment" value={layout.align} options={[["left", "Left"], ["justify", "Justified"]]} onChange={(align) => updateLayout({ align })} />
            <Seg label="Line spacing" value={layout.leading} options={[["tight", "Tight"], ["normal", "Normal"], ["loose", "Airy"]]} onChange={(leading) => updateLayout({ leading })} />
            <Seg label="Column width" value={layout.width} options={[["narrow", "Narrow"], ["normal", "Normal"], ["wide", "Wide"]]} onChange={(width) => updateLayout({ width })} />

            <fieldset className="rd-field">
              <legend>Images</legend>
              <div className="rd-imgs">
                {(
                  [
                    ["column", "In column"],
                    ["wrap", "Wrapped"],
                    ["wide", "Wide"],
                    ["off", "Text only"],
                  ] as const
                ).map(([v, name]) => (
                  <button key={v} type="button" className="rd-img-opt" aria-pressed={layout.images === v} onClick={() => updateLayout({ images: v })}>
                    <span className="rd-img-opt__ico" data-mode={v} aria-hidden="true">
                      <i />
                      <b />
                      <b />
                      <b />
                    </span>
                    {name}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="rd-field">
              <legend>Page texture</legend>
              <div className="ac-textures">
                {READING_TEXTURES.map((t) => (
                  <button key={t.id} type="button" className="ac-texture" aria-pressed={prefs.texture === t.id} onClick={() => updatePrefs({ texture: t.id })}>
                    <span className="ac-texture__chip tex" data-texture={t.id} style={{ background: css["--background"] }} />
                    {t.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <Seg label="Grain" value={prefs.grain} options={[["off", "Off"], ["m", "Medium"], ["h", "High"]]} onChange={(grain) => updatePrefs({ grain })} />

            <button type="button" className="ac-link rd-reset" onClick={() => (updatePrefs(DEFAULT_PREFS), updateLayout(DEFAULT_LAYOUT))}>
              Reset to default
            </button>
            <p className="rd-hint">
              Shortcuts: <kbd>F</kbd> focus, <kbd>B</kbd> bookmark, <kbd>Esc</kbd> close.
            </p>
          </div>
        )}
      </aside>

      <p className={`rd-toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </p>
    </div>
  );
}
