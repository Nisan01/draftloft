"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SiteHeader } from "@/components/site/header";
import { STORIES, roomColor, type Room, type Story } from "@/components/explore/content";
import { RoomBook } from "@/components/rooms/room-book";
import { palettes } from "@/lib/theme/palettes";
import type { PaletteName } from "@/types/theme";
import { READING_FONTS, READING_TEXTURES, readingFontVars, type ReadingFont, type ReadingTexture } from "@/lib/theme/reading-fonts";
import { findStory } from "@/components/reader/article-data";
import { DEFAULT_SAVED, loadSaved, storeSaved, type Highlight } from "@/components/reader/store";
import "../landing/landing.css";
import "../explore/explore.css";
import "./account.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ------------------------------------------------------------------ demo data (until auth + DB) */

type Profile = { name: string; handle: string; bio: string; photo?: string };
const DEFAULT_PROFILE: Profile = {
  name: "Mira Okafor",
  handle: "@mira",
  bio: "Night train enthusiast. Reads a little of everything, finishes most of it.",
};
const JOINED = "Reading since March 2026";

const story = (slug: string) => (STORIES.find((s) => s.slug === slug) ?? findStory(slug))!;

const READING = [
  { slug: "salt-roads", progress: 0.62 },
  { slug: "the-clockmaker", progress: 0.35 },
  { slug: "teaching-my-gran-to-code", progress: 0.8 },
  { slug: "notebooks-i-never-finished", progress: 0.15 },
  { slug: "an-island-without-roads", progress: 0.48 },
  { slug: "the-last-letter", progress: 0.9 },
];


const HIGHLIGHTS = [
  { slug: "night-train-to-lviv", text: "The conductor brought tea at 2am and told me which station his grandmother was born near.", color: "#e9dca8" },
  { slug: "the-lighthouse-keepers-daughter", text: "She counted ships the way other children counted sheep.", color: "#cfe0c4" },
  { slug: "slow-mornings", text: "No phone until the kettle boils. It sounds small. It changed how my whole day starts.", color: "#e6d2e0" },
  { slug: "clay-and-patience", text: "My first hundred bowls cracked in the kiln. Bowl one hundred and one did not.", color: "#d4e1ea" },
];

const HISTORY = [
  { when: "Today", slug: "one-pan-sundays" },
  { when: "Yesterday", slug: "my-first-pull-request" },
  { when: "Yesterday", slug: "the-lighthouse-keepers-daughter" },
  { when: "28 Nov", slug: "slow-mornings" },
  { when: "26 Nov", slug: "learning-to-draw-at-40" },
  { when: "24 Nov", slug: "a-blue-i-cannot-buy" },
];

const MY_ROOMS: Room[] = ["Travel", "Fiction", "Poetry", "Food"];

const MY_WRITING = [
  { title: "The year I learned to listen", status: "Draft", meta: "Edited 2 hours ago · 1,240 words" },
  { title: "What my grandmother kept in her coat", status: "Published", meta: "In Lifestyle · 312 reads" },
  { title: "Notes from a night bus", status: "Draft", meta: "Edited 3 days ago · 480 words" },
];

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

function EditProfile({ open, profile, onClose, onSave }: { open: boolean; profile: Profile; onClose: () => void; onSave: (p: Profile) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(profile);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setDraft(profile);
      d.showModal();
      gsap.fromTo(d, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
    } else if (!open && d.open) d.close();
  }, [open, profile]);

  const onPhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setDraft((d) => ({ ...d, photo: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  return (
    <dialog ref={ref} className="ac-dialog" onClose={onClose} aria-labelledby="edit-t">
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(draft);
        }}
      >
        <h2 id="edit-t">Edit profile</h2>
        <div className="ac-dialog__photo">
          <Avatar p={draft} />
          <div>
            <label className="ac-btn">
              Change photo
              <input type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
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
          <input value={draft.handle} onChange={(e) => setDraft({ ...draft, handle: e.target.value })} required maxLength={30} />
        </label>
        <label className="ac-field">
          <span>Bio</span>
          <textarea value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} rows={3} maxLength={160} />
          <small>{160 - draft.bio.length} characters left</small>
        </label>
        <div className="ac-dialog__foot">
          <button type="button" className="ac-btn ac-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ac-btn ac-btn--solid">
            Save changes
          </button>
        </div>
      </form>
    </dialog>
  );
}

/* ------------------------------------------------------------------ reading mode */

type ReadingPrefs = { palette: PaletteName; size: "s" | "m" | "l"; font: ReadingFont; texture: ReadingTexture };
const DEFAULT_PREFS: ReadingPrefs = { palette: "amber", size: "m", font: "literata", texture: "paper" };

function ReadingMode() {
  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("draftloft-reading");
      const palette = localStorage.getItem("draftloft-palette") as PaletteName | null;
      const stored = raw ? JSON.parse(raw) : {};
      const next: ReadingPrefs = {
        ...DEFAULT_PREFS,
        ...(["s", "m", "l"].includes(stored.size) ? { size: stored.size } : {}),
        ...(READING_FONTS.some((f) => f.id === stored.font) ? { font: stored.font } : {}),
        ...(READING_TEXTURES.some((t) => t.id === stored.texture) ? { texture: stored.texture } : {}),
        ...(palette && palettes[palette] ? { palette } : {}),
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- load saved preferences after hydration
      setPrefs(next);
    } catch {}
  }, []);

  const update = (p: Partial<ReadingPrefs>) => {
    const next = { ...prefs, ...p };
    setPrefs(next);
    localStorage.setItem("draftloft-reading", JSON.stringify(next));
    localStorage.setItem("draftloft-palette", next.palette);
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

export function AccountPage() {
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [editing, setEditing] = useState(false);
  const [saved, setSavedState] = useState<string[]>(DEFAULT_SAVED);
  const [myHighlights, setMyHighlights] = useState<{ slug: string; text: string; color: string }[]>([]);
  const setSaved = (fn: (v: string[]) => string[]) =>
    setSavedState((v) => {
      const next = fn(v);
      storeSaved(next);
      return next;
    });

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- saved stories and highlights from the reader, after hydration */
    setSavedState(loadSaved().filter((s) => story(s)));
    try {
      const all = JSON.parse(localStorage.getItem("draftloft-highlights") ?? "{}") as Record<string, Highlight[]>;
      setMyHighlights(Object.entries(all).flatMap(([slug, list]) => (story(slug) ? list.map((h) => ({ slug, text: h.text, color: h.color })) : [])).reverse());
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
    try {
      const raw = localStorage.getItem("draftloft-profile");
      if (raw) setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const saveProfile = (p: Profile) => {
    setProfile(p);
    try {
      localStorage.setItem("draftloft-profile", JSON.stringify(p));
    } catch {
      // a very large photo can exceed storage; keep it for this visit only
    }
    setEditing(false);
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

  const reading = READING.map((r) => ({ s: story(r.slug), progress: r.progress }));
  const savedStories = saved.map(story);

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
                <span>{profile.handle}</span>
                <span>{JOINED}</span>
              </p>
              <p className="ac-bio">{profile.bio}</p>
            </div>
            <div className="ac-actions">
              <button type="button" className="ac-btn ac-btn--solid" onClick={() => setEditing(true)}>
                Edit profile
              </button>
              <button type="button" className="ac-btn" onClick={() => alert("Log out will work once accounts are connected.")}>
                Log out
              </button>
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
                      <button type="button" className="ac-unsave" aria-label={`Remove ${s.title} from saved`} onClick={() => setSaved((v) => v.filter((x) => x !== s.slug))}>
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
          <div className="ac-highlights">
            {[...myHighlights, ...HIGHLIGHTS].map((h, i) => {
              const s = story(h.slug);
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
            <ReadingMode />
          </div>
        </section>

        {/* my rooms */}
        <section id="rooms" className="ex-sec ac-sec" aria-labelledby="rooms-t">
          <SectionHead id="rooms" title="My Rooms">
            <Link className="ex-more" href="/rooms">
              Find more Rooms <Arrow />
            </Link>
          </SectionHead>
          <div className="ac-rooms" data-reveal>
            {MY_ROOMS.map((r) => (
              <RoomBook key={r} room={r} compact />
            ))}
          </div>
        </section>

        {/* history */}
        <section id="history" className="ex-sec ac-sec" aria-labelledby="history-t">
          <SectionHead id="history" title="Reading history">
            <span className="ac-count">12 stories this month</span>
          </SectionHead>
          <ol className="ac-history">
            {HISTORY.map((h, i) => {
              const s = story(h.slug);
              return (
                <li key={`${h.slug}-${i}`} data-reveal>
                  <span className="ac-history__when">{h.when}</span>
                  <Link href={`/articles/${s.slug}`} className="ac-history__title">
                    {s.title}
                  </Link>
                  <Tag room={s.room} />
                  <span className="ac-history__meta">{s.minutes} min · Finished</span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* my writing */}
        <section id="writing" className="ex-sec ac-sec" aria-labelledby="writing-t">
          <SectionHead id="writing" title="My writing">
            <div className="ac-head__actions">
              <Link className="ac-btn" href="/dashboard">
                Open my writing
              </Link>
              <Link className="ac-btn ac-btn--solid" href="/write">
                Start a new story
              </Link>
            </div>
          </SectionHead>
          <div className="ac-writing">
            {MY_WRITING.map((w) => (
              <Link key={w.title} href="/dashboard" className="ac-wcard" data-reveal>
                <span className={`ac-status ac-status--${w.status.toLowerCase()}`}>{w.status}</span>
                <h3>{w.title}</h3>
                <p>{w.meta}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <EditProfile open={editing} profile={profile} onClose={() => setEditing(false)} onSave={saveProfile} />
    </div>
  );
}
