"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SiteHeader } from "@/components/site/header";
import { roomColor, roomPhoto, type Room, type Story } from "@/components/explore/content";
import { RoomBook } from "@/components/rooms/room-book";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";
import { READING_FONTS, READING_GRAIN, READING_TEXTURES, readingFontVars } from "@/lib/theme/reading-fonts";
import { DEFAULT_PREFS, importLocalOnce, loadPrefs, savePrefs, type ReadingPrefs, cleanPrefs } from "@/components/reader/store";
import { importLocalData, savePreferences, setBookmark } from "@/app/actions/reader";
import { signOutNow, updateProfile } from "@/app/actions/auth";
import { deleteArticle } from "@/app/actions/articles";
import { uploadImage } from "@/lib/uploads/image-upload";
import type { AccountData } from "@/lib/db/queries/account";
import "../landing/landing.css";
import "../explore/explore.css";
import "./account.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ------------------------------------------------------------------ profile */

type Profile = { name: string; handle: string; bio: string; photo?: string };
const toProfile = (p: AccountData["profile"]): Profile => ({ name: p.name || "Reader", handle: p.username, bio: p.bio, photo: p.image ?? undefined });
const joined = (iso: string) => `Reading since ${new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;

/** "Today", "Yesterday" or "28 Nov". */
function when(iso: string) {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(new Date()) - day(d)) / 86400000);
  return diff === 0 ? "Today" : diff === 1 ? "Yesterday" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const SECTIONS = [
  ["continue", "Continue reading"],
  ["saved", "Saved"],
  ["highlights", "Highlights"],
  ["reading-mode", "Reading mode"],
  ["rooms", "My Rooms"],
  ["history", "History"],
  ["writing", "My writing"],
] as const;

/* ------------------------------------------------------------------ small pieces */

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tag({ room }: { room: Room }) {
  return (
    <span className="ex-tag">
      <i style={{ background: roomColor(room) }} />
      {room}
    </span>
  );
}

function Thumb({ s }: { s: Story }) {
  return s.image ? (
    <div className="ac-card__img">
      <img src={s.image} alt="" loading="lazy" />
    </div>
  ) : (
    <div className="ac-card__img ac-card__img--blank" style={{ ["--room" as string]: roomColor(s.room) }} />
  );
}

function SectionHead({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="ac-head" data-reveal>
      <h2 id={`${id}-t`} className="ex-h2">
        {title}
      </h2>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ my writing */

type Writing = AccountData["writing"][number];
const STATUS: Record<string, string> = { published: "Published", draft: "Draft", scheduled: "Scheduled", archived: "Unpublished" };
const fmt = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const plural = (n: number, one: string, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`;
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function MyWriting({ items: initial, followers }: { items: Writing[]; followers: number }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const sum = (k: "reads" | "reactions" | "responses") => items.reduce((n, w) => n + w[k], 0);
  const published = items.filter((w) => w.status === "published").length;
  const drafts = items.filter((w) => w.status === "draft").length;

  const remove = async (w: Writing) => {
    if (busy || !window.confirm(`Delete "${w.title}"? Its responses and reactions go with it. This cannot be undone.`)) return;
    setBusy(w.slug);
    setError("");
    const res = await deleteArticle(w.slug);
    setBusy("");
    if (!res.ok) return setError(res.error);
    setItems((all) => all.filter((x) => x.slug !== w.slug));
  };

  if (!items.length)
    return (
      <div className="ac-wempty">
        <p className="ac-wempty__big">Every writer here started with a blank page.</p>
        <p>A walk you keep thinking about, a lesson that took years, a small thing you noticed today. Write it down. Your stories, with how many people read them, will live here.</p>
        <Link className="ac-btn ac-btn--solid" href="/write">
          Write your first story
        </Link>
      </div>
    );

  return (
    <>
      <dl className="ac-wstats">
        {[
          ["Published", published],
          ["Drafts", drafts],
          ["Reads", sum("reads")],
          ["Reactions", sum("reactions")],
          ["Responses", sum("responses")],
          ["Followers", followers],
        ].map(([label, n]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{fmt(n as number)}</dd>
          </div>
        ))}
      </dl>
      {error && (
        <p className="ac-werror" role="alert">
          {error}
        </p>
      )}
      <ul className="ac-wlist">
        {items.map((w) => {
          const live = w.status === "published";
          return (
            <li key={w.slug} className="ac-wrow" aria-busy={busy === w.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element -- covers come from our bucket or the Room photos */}
              <img src={w.image ?? roomPhoto(w.room)} alt="" loading="lazy" />
              <div className="ac-wrow__main">
                <span className={`ac-status ac-status--${w.status}`}>{STATUS[w.status] ?? w.status}</span>
                <h3>
                  <Link href={live ? `/articles/${w.slug}` : `/write?edit=${w.slug}`}>{w.title}</Link>
                </h3>
                <p className="ac-wrow__meta">
                  {w.room} · {w.publishedAt ? `Published ${shortDate(w.publishedAt)}` : `Edited ${shortDate(w.updatedAt)}`} · {w.readTime} min read
                </p>
                {live && (
                  <p className="ac-wrow__nums">
                    <span>{plural(w.reads, "read")}</span>
                    <span>{plural(w.reactions, "reaction")}</span>
                    <span>{plural(w.responses, "response")}</span>
                    <span>{plural(w.saves, "save")}</span>
                  </p>
                )}
              </div>
              <div className="ac-wrow__acts">
                <Link className="ac-icon" href={`/write?edit=${w.slug}`} aria-label={`Edit ${w.title}`} title="Edit">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
                  </svg>
                </Link>
                <button type="button" className="ac-icon ac-icon--danger" aria-label={`Delete ${w.title}`} title="Delete" onClick={() => void remove(w)} disabled={!!busy}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V4.5h5V7" />
                  </svg>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Avatar({ p }: { p: Profile }) {
  return p.photo ? (
    <img className="ac-avatar" src={p.photo} alt="" />
  ) : (
    <span className="ac-avatar" aria-hidden="true">
      {p.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)}
    </span>
  );
}

/* ------------------------------------------------------------------ edit profile */

function EditProfile({ open, profile, onClose, onSave }: { open: boolean; profile: Profile; onClose: () => void; onSave: (p: Profile) => Promise<string | null> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "photo" | "save">("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setDraft(profile);
      setError("");
      d.showModal();
      gsap.fromTo(d, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
    } else if (!open && d.open) d.close();
  }, [open, profile]);

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setBusy("photo");
    setError("");
    try {
      const url = await uploadImage(file, "avatar");
      setDraft((d) => ({ ...d, photo: url }));
    } catch (e) {
      setError((e as Error)?.message || "That photo could not be added.");
    } finally {
      setBusy("");
    }
  };

  return (
    <dialog ref={ref} className="ac-dialog" onClose={onClose} aria-labelledby="edit-t">
      <form
        method="dialog"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy("save");
          setError((await onSave(draft)) ?? "");
          setBusy("");
        }}
      >
        <h2 id="edit-t">Edit profile</h2>
        <div className="ac-dialog__photo">
          <Avatar p={draft} />
          <div>
            <label className="ac-btn">
              {busy === "photo" ? "Adding photo" : "Change photo"}
              <input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => void onPhoto(e.target.files?.[0])} />
            </label>
            {draft.photo && (
              <button type="button" className="ac-link" onClick={() => setDraft((d) => ({ ...d, photo: undefined }))}>
                Remove photo
              </button>
            )}
          </div>
        </div>
        <label className="ac-field">
          <span>Name</span>
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required maxLength={60} />
        </label>
        <label className="ac-field">
          <span>Username</span>
          <input value={draft.handle} onChange={(e) => setDraft({ ...draft, handle: e.target.value.toLowerCase() })} required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9_\-]{1,28}[a-z0-9]" autoCapitalize="none" spellCheck={false} />
        </label>
        <label className="ac-field">
          <span>Bio</span>
          <textarea value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} rows={3} maxLength={160} />
          <small>{160 - draft.bio.length} characters left</small>
        </label>
        {error && (
          <p className="ac-dialog__error" role="alert">
            {error}
          </p>
        )}
        <div className="ac-dialog__foot">
          <button type="button" className="ac-btn ac-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ac-btn ac-btn--solid" disabled={!!busy}>
            {busy === "save" ? "Saving" : "Save changes"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/* ------------------------------------------------------------------ reading mode */

function ReadingMode({ initial }: { initial: Partial<ReadingPrefs> | null }) {
  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // database first; this browser's copy if the account has none yet
    const next = initial ? cleanPrefs(initial, loadPrefs()) : loadPrefs();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved preferences after hydration
    setPrefs(next);
    savePrefs(next);
  }, [initial]);

  const update = (p: Partial<ReadingPrefs>) => {
    const next = { ...prefs, ...p };
    setPrefs(next);
    savePrefs(next);
    void savePreferences({ prefs: next });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  const css = palettes[prefs.palette].css;
  const family = READING_FONTS.find((f) => f.id === prefs.font)!.family;
  return (
    <div className={`ac-mode ${readingFontVars}`}>
      <div className="ac-mode__controls">
        <fieldset>
          <legend>Colour</legend>
          <div className="ac-swatches">
            {(Object.keys(palettes) as PaletteName[]).map((name) => (
              <button key={name} type="button" className="ac-swatch" aria-pressed={prefs.palette === name} onClick={() => update({ palette: name })}>
                <span style={{ background: palettes[name].css["--background"], color: palettes[name].css["--foreground"], borderColor: palettes[name].css["--border"] }}>Aa</span>
                {palettes[name].label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Typeface</legend>
          <div className="ac-fonts">
            {READING_FONTS.map((f) => (
              <button key={f.id} type="button" className="ac-font" aria-pressed={prefs.font === f.id} onClick={() => update({ font: f.id })}>
                <span className="ac-font__aa" style={{ fontFamily: f.family }}>
                  Ag
                </span>
                <span className="ac-font__name">{f.name}</span>
                <span className="ac-font__note">{f.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Page texture</legend>
          <div className="ac-textures">
            {READING_TEXTURES.map((t) => (
              <button key={t.id} type="button" className="ac-texture" aria-pressed={prefs.texture === t.id} onClick={() => update({ texture: t.id })}>
                <span className="ac-texture__chip tex" data-texture={t.id} style={{ background: css["--background"] }} />
                {t.name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Grain</legend>
          <div className="ac-seg">
            {READING_GRAIN.map((g) => (
              <button key={g.id} type="button" aria-pressed={prefs.grain === g.id} onClick={() => update({ grain: g.id })}>
                {g.name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Text size</legend>
          <div className="ac-seg">
            {(["s", "m", "l"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={prefs.size === s} aria-label={{ s: "Small", m: "Medium", l: "Large" }[s]} onClick={() => update({ size: s })} style={{ fontSize: { s: "0.85rem", m: "1rem", l: "1.2rem" }[s] }}>
                A
              </button>
            ))}
          </div>
        </fieldset>

        <p className="ac-saved" aria-live="polite">
          {saved ? "Saved. Stories will open this way." : "Stories you open will use these settings."}
        </p>
      </div>

      <div className="ac-preview-wrap">
        <div
          className="ac-preview tex"
          data-texture={prefs.texture}
          style={{
            background: css["--background"],
            color: css["--foreground"],
            borderColor: css["--border"],
            fontFamily: family,
            fontSize: { s: "0.98rem", m: "1.1rem", l: "1.26rem" }[prefs.size],
          }}
          aria-label="Preview of your reading mode"
        >
          {prefs.grain !== "off" && <span className="grain" data-grain={prefs.grain} aria-hidden="true" />}
          <span className="ac-preview__tag" style={{ color: css["--accent"] }}>
            Travel
          </span>
          <h3>Night train to Lviv</h3>
          <p>
            <span className="ac-drop" style={{ color: css["--accent"] }}>
              T
            </span>
            he carriage smelled of wool and oranges. Somewhere past midnight{" "}
            <mark style={{ background: css["--highlight"], color: "inherit" }}>the conductor brought tea and told me which station his grandmother was born near</mark>, as if it
            were the most ordinary thing in the world.
          </p>
          <p>Outside, the fields went by in the dark, one lit window at a time.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export function AccountPage({ data }: { data: AccountData }) {
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [profile, setProfile] = useState<Profile>(() => toProfile(data.profile));
  const [editing, setEditing] = useState(false);
  const [savedStories, setSavedStories] = useState<Story[]>(data.saved);
  const unsave = (slug: string) => {
    setSavedStories((v) => v.filter((x) => x.slug !== slug));
    void setBookmark(slug, false);
  };

  useEffect(() => {
    // move anything this browser saved before Phase 2 into the account, then show it
    void importLocalOnce(async (d) => {
      await importLocalData(d);
      window.location.reload();
    });
  }, []);

  const saveProfile = async (p: Profile) => {
    const res = await updateProfile({ name: p.name, username: p.handle, bio: p.bio, image: p.photo ?? null });
    if (!res.ok) return res.error;
    setProfile({ ...p, handle: p.handle.trim().replace(/^@/, "").toLowerCase() });
    setEditing(false);
    return null;
  };

  useEffect(() => {
    const h = headerRef.current;
    const on = () => h?.classList.toggle("is-scrolled", window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ac-profile > *", { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });
        gsap.set("[data-reveal]", { opacity: 0, y: 28 });
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 }),
        });
        gsap.utils.toArray<HTMLElement>(".ac-progress span").forEach((el) =>
          gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const reading = data.reading.map((r) => ({ s: r.story, progress: r.progress }));

  return (
    <div className="landing explore account-page" ref={root}>
      <SiteHeader headerRef={headerRef} />
      <main>
        {/* profile */}
        <section className="ex-sec ac-top" aria-labelledby="ac-name">
          <div className="ac-profile">
            <Avatar p={profile} />
            <div className="ac-who">
              <h1 id="ac-name">{profile.name}</h1>
              <p className="ac-handle">
                <span>@{profile.handle}</span>
              </p>
              {profile.bio && <p className="ac-bio">{profile.bio}</p>}
              <p className="ac-since">{joined(data.profile.joined)}</p>
            </div>
            <div className="ac-actions">
              <button type="button" className="ac-btn ac-btn--solid" onClick={() => setEditing(true)}>
                Edit profile
              </button>
              <Link className="ac-btn" href="/notifications">
                Notifications{data.unread > 0 && <span className="ac-badge">{data.unread}</span>}
              </Link>
              {data.profile.username && (
                <Link className="ac-btn" href={`/writers/${data.profile.username}`}>
                  Public profile
                </Link>
              )}
              {data.profile.role === "admin" && (
                <Link className="ac-btn" href="/admin">
                  Admin
                </Link>
              )}
              <form action={signOutNow}>
                <button type="submit" className="ac-btn">
                  Log out
                </button>
              </form>
            </div>
          </div>
          <nav className="ac-jump" aria-label="Account sections">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
        </section>

        {/* continue reading */}
        <section id="continue" className="ex-sec ac-sec" aria-labelledby="continue-t">
          <SectionHead id="continue" title="Continue reading" />
          {reading.length === 0 && (
            <p className="ex-empty">
              Stories you start will wait for you here. <Link href="/explore">Explore stories</Link>
            </p>
          )}
          <div className="ac-grid">
            {reading.map(({ s, progress }) => (
              <article key={s.slug} className="ac-card" data-reveal>
                <Thumb s={s} />
                <div className="ac-card__body">
                  <Tag room={s.room} />
                  <h3>
                    <Link href={`/articles/${s.slug}`}>{s.title}</Link>
                  </h3>
                  <p className="ex-meta">
                    <span>{s.author}</span>
                  </p>
                  <div className="ac-progress" role="progressbar" aria-label="Read" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${progress * 100}%` }} />
                  </div>
                  <div className="ac-card__foot">
                    <span>{Math.max(1, Math.round(s.minutes * (1 - progress)))} min left</span>
                    <Link className="ex-more" href={`/articles/${s.slug}`}>
                      Continue <Arrow />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* saved */}
        <section id="saved" className="ex-sec ac-sec" aria-labelledby="saved-t">
          <SectionHead id="saved" title="Saved stories">
            <span className="ac-count">{savedStories.length} saved</span>
          </SectionHead>
          {savedStories.length ? (
            <div className="ac-grid">
              {savedStories.map((s) => (
                <article key={s.slug} className="ac-card" data-reveal>
                  <Thumb s={s} />
                  <div className="ac-card__body">
                    <Tag room={s.room} />
                    <h3>
                      <Link href={`/articles/${s.slug}`}>{s.title}</Link>
                    </h3>
                    <p className="ex-taste ac-clamp">{s.taste}</p>
                    <div className="ac-card__foot">
                      <span>{s.minutes} min read</span>
                      <button type="button" className="ac-unsave" aria-label={`Remove ${s.title} from saved`} onClick={() => unsave(s.slug)}>
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M4 2.5h8v11L8 10.5l-4 3z" fill="currentColor" />
                        </svg>
                        Saved
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="ex-empty">
              Nothing saved yet. Tap the bookmark on any story to keep it here. <Link href="/explore">Explore stories</Link>
            </p>
          )}
        </section>

        {/* highlights */}
        <section id="highlights" className="ex-sec ac-sec" aria-labelledby="highlights-t">
          <SectionHead id="highlights" title="Highlights" />
          {data.highlights.length === 0 && <p className="ex-empty">Select any sentence while reading to highlight it. Your highlights will collect here.</p>}
          <div className="ac-highlights">
            {data.highlights.map((h, i) => {
              const s = { slug: h.slug, title: h.title, author: h.author };
              return (
                <figure key={`${h.slug}-${i}`} className="ac-hl" data-reveal>
                  <blockquote>
                    <mark style={{ background: h.color }}>{h.text}</mark>
                  </blockquote>
                  <figcaption>
                    <span>
                      {s.title}, {s.author}
                    </span>
                    <Link className="ex-more" href={`/articles/${s.slug}`}>
                      Back to the story <Arrow />
                    </Link>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        {/* reading mode */}
        <section id="reading-mode" className="ex-sec ac-sec" aria-labelledby="reading-mode-t">
          <SectionHead id="reading-mode" title="Reading mode" />
          <div data-reveal>
            <ReadingMode initial={data.prefs as Partial<ReadingPrefs> | null} />
          </div>
        </section>

        {/* my rooms */}
        <section id="rooms" className="ex-sec ac-sec" aria-labelledby="rooms-t">
          <SectionHead id="rooms" title="My Rooms">
            <Link className="ex-more" href="/rooms">
              Find more Rooms <Arrow />
            </Link>
          </SectionHead>
          {data.myRooms.length === 0 && (
            <p className="ex-empty">
              Open any Room and choose <strong>Add to my Rooms</strong> to keep it here. <Link href="/rooms">Browse Rooms</Link>
            </p>
          )}
          <div className="ac-rooms" data-reveal>
            {data.myRooms.map((r) => (
              <RoomBook key={r} room={r} compact />
            ))}
          </div>
        </section>

        {/* history */}
        <section id="history" className="ex-sec ac-sec" aria-labelledby="history-t">
          <SectionHead id="history" title="Reading history">
            <span className="ac-count">
              {data.historyThisMonth} {data.historyThisMonth === 1 ? "story" : "stories"} this month
            </span>
          </SectionHead>
          {data.history.length === 0 && <p className="ex-empty">The stories you read will be listed here.</p>}
          <ol className="ac-history">
            {data.history.map((h) => {
              const s = h.story;
              return (
                <li key={s.slug} data-reveal>
                  <span className="ac-history__when">{when(h.at)}</span>
                  <Link href={`/articles/${s.slug}`} className="ac-history__title">
                    {s.title}
                  </Link>
                  <Tag room={s.room} />
                  <span className="ac-history__meta">
                    {s.minutes} min · {h.progress >= 0.98 ? "Finished" : `${Math.round(h.progress * 100)}% read`}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* my writing */}
        <section id="writing" className="ex-sec ac-sec" aria-labelledby="writing-t">
          <SectionHead id="writing" title="My writing" />
          <MyWriting items={data.writing} followers={data.followers} />
        </section>
      </main>

      <EditProfile open={editing} profile={profile} onClose={() => setEditing(false)} onSave={saveProfile} />
    </div>
  );
}
