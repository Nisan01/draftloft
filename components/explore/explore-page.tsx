"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { LAYOUTS, type Slot } from "./layouts";
import { FollowRoom } from "@/components/rooms/follow-room";
import { FEATURE, ROOMS, ROOM_LINES, STORIES, roomColor, roomPhoto, roomSlug, storiesFor, type Room, type Story } from "./content";
import "../landing/landing.css";
import "./explore.css";

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);
// soft ease-out bezier for hover lifts
// Both shadows use the same layer structure and explicit colours, and the rest value is set
// by GSAP up front, so the tween never has to guess a start value (which flashed black).
const SHADOW_REST = "rgba(55,55,47,0.06) 0px 1px 2px 0px, rgba(55,55,47,0.28) 0px 12px 32px -14px";
const SHADOW_LIFT = "rgba(55,55,47,0.08) 0px 2px 4px 0px, rgba(55,55,47,0.4) 0px 26px 46px -18px";
const LIFT_EASE = CustomEase.create("liftEase", "0.22, 1, 0.36, 1");

const href = (s: Story) => `/articles/${s.slug}`;

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- small shared pieces ---------- */

function Tag({ room }: { room: Room }) {
  return (
    <span className="ex-tag">
      <i style={{ background: roomColor(room) }} />
      {room}
    </span>
  );
}

function Meta({ s }: { s: Story }) {
  return (
    <p className="ex-meta">
      <span>{s.author}</span>
      <span>{s.minutes} min read</span>
    </p>
  );
}

function ReadMore({ s, label = "Read more" }: { s: Story; label?: string }) {
  return (
    <Link className="ex-more" href={href(s)}>
      {label}
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

/* ---------- toolbar: Room filter + Surprise me (sits inside the page, not a second nav) ---------- */

function Toolbar({ room, setRoom, onShuffle, linkRooms }: { room: Room | "All"; setRoom: (r: Room | "All") => void; onShuffle: () => void; linkRooms?: boolean }) {
  const router = useRouter();
  const names = ["All", ...ROOMS.map((r) => r.name)] as const;
  return (
    <div className="ex-toolbar" role="group" aria-label="Filter stories by Room">
      {/* phones: one dropdown instead of the long row of Room buttons */}
      <label className="ex-roomsel">
        <span className="sr-only">Room</span>
        {room !== "All" && <i style={{ background: roomColor(room) }} aria-hidden="true" />}
        <select
          value={room}
          onChange={(e) => {
            const r = e.target.value as Room | "All";
            if (linkRooms) router.push(r === "All" ? "/rooms" : `/rooms/${roomSlug(r)}`);
            else setRoom(r);
          }}
        >
          {names.map((r) => (
            <option key={r} value={r}>
              {r === "All" ? "All Rooms" : r}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </label>
      <div className="ex-chips">
        {names.map((r) =>
          linkRooms ? (
            <Link key={r} className="ex-chip" aria-current={room === r ? "page" : undefined} href={r === "All" ? "/rooms" : `/rooms/${roomSlug(r)}`}>
              {r !== "All" && <i style={{ background: roomColor(r) }} />}
              {r === "All" ? "All Rooms" : r}
            </Link>
          ) : (
          <button key={r} type="button" className="ex-chip" aria-pressed={room === r} onClick={() => setRoom(r)}>
            {r !== "All" && <i style={{ background: roomColor(r) }} />}
            {r}
          </button>
          ),
        )}
      </div>
      <button type="button" className="ex-shuffle" onClick={onShuffle}>
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3 6h3.5c3 0 4 8 7 8H17M3 14h3.5c1.2 0 2-1.2 2.7-2.6M17 6h-3.5c-1.2 0-2 1.2-2.7 2.6M15 4l2 2-2 2M15 12l2 2-2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Surprise me
      </button>
    </div>
  );
}

/* =====================================================================
   SECTION 1 — the browse grid, three arrangements
   ===================================================================== */

/** B: Pinboard. Masonry columns; each card picks a different paper treatment. */
function PinCard({ s, i, slot }: { s: Story; i: number; slot?: Slot }) {
  const big = !slot || slot.h >= 5 || (slot.w === 2 && slot.h >= 4);
  const showImg = !!s.image && big;
  const kind = showImg ? (slot?.w === 2 ? "photo-wide" : "photo") : i % 2 ? "quote" : "drop";
  const style = {
    ["--room" as string]: roomColor(s.room),
    ...(slot && { ["--c" as string]: slot.col, ["--r" as string]: slot.row, ["--w" as string]: slot.w, ["--h" as string]: slot.h }),
  };
  return (
    <article className={`p-card p-${kind} ${slot ? `p-slot p-h${slot.h}` : ""}`} data-reveal data-lift style={style}>
      {showImg && (
        <div className="p-img">
          <img src={s.image} alt="" loading="lazy" />
        </div>
      )}
      <div className="p-body">
        <Tag room={s.room} />
        <h3>
          <Link href={href(s)}>{s.title}</Link>
        </h3>
        {kind === "quote" ? <blockquote>“{s.taste}”</blockquote> : <p className="ex-taste">{s.taste}</p>}
        <div className="p-foot">
          <Meta s={s} />
          <ReadMore s={s} />
        </div>
      </div>
    </article>
  );
}

/**
 * The "All" board: one of the fixed LAYOUTS (14 slots, flat bottom) plus a closing row of
 * four equal cards. Photo stories go to the biggest slots. Filtered views are a plain even grid.
 */
function PinboardGrid({ items, layout }: { items: Story[]; layout: number }) {
  if (items.length < 18) {
    return (
      <div className="pin-row">
        {items.map((s, i) => (
          <PinCard key={s.slug} s={s} i={i} />
        ))}
      </div>
    );
  }
  const slots = LAYOUTS[layout];
  const board = items.slice(0, slots.length);
  const last = items.slice(slots.length, slots.length + 4);
  const bySize = slots.map((_, i) => i).sort((a, b) => slots[b].w * slots[b].h - slots[a].w * slots[a].h);
  const photos = board.filter((s) => s.image);
  const text = board.filter((s) => !s.image);
  const assigned: Story[] = [];
  bySize.forEach((slotIndex) => {
    assigned[slotIndex] = (photos.length ? photos.shift() : text.shift())!;
  });
  return (
    <>
      <div className="pin-board">
        {slots.map((slot, i) => (
          <PinCard key={assigned[i].slug} s={assigned[i]} i={i} slot={slot} />
        ))}
      </div>
      <div className="pin-row pin-row--close">
        {last.map((s, i) => (
          <PinCard key={s.slug} s={s} i={i + 1} />
        ))}
      </div>
    </>
  );
}

/* =====================================================================
   SECTION 2 — one large image story
   ===================================================================== */

/** The feature story, mounted like a framed print. */
function FeatureB({ s }: { s: Story }) {
  return (
    <section className="feature feature--mat" aria-labelledby="feat-b">
      <div className="ft-panel">
        <div className="ft-img">
          <img src={s.image} alt="" />
        </div>
        <div className="ft-text">
          <Tag room={s.room} />
          <h2 id="feat-b">{s.title}</h2>
          <p className="ex-lede">{s.taste}</p>
          <blockquote>“By day nine I stopped checking the map. The road had been walked so often it simply showed you the way.”</blockquote>
          <div className="ft-foot">
            <Meta s={s} />
            <ReadMore s={s} label="Read the story" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   SECTION 3 — a differently arranged mix
   ===================================================================== */

/** B: Pinned notes on a cork-free wall: slight 2D rotation, straighten on hover. */
function MixB({ stories }: { stories: Story[] }) {
  const notes = stories.slice(0, 8);
  return (
    <section className="ex-sec mix-b" aria-labelledby="mix-b">
      <h2 id="mix-b" className="ex-h2" data-reveal>Left on the board this week</h2>
      <div className="notes">
        {notes.map((s, i) => (
          <article key={s.slug} className="note" data-pop data-lift data-rot={[-2, 1.6, -0.8, 2.2][i % 4]} data-y={[0, 24, -8, 32][i % 4]} style={{ ["--room" as string]: roomColor(s.room) }}>
            <span className="pin" aria-hidden="true" />
            <img src={s.image ?? roomPhoto(s.room, i + 1)} alt="" loading="lazy" />
            <Tag room={s.room} />
            <h3>
              <Link href={href(s)}>{s.title}</Link>
            </h3>
            {i % 2 === 1 && <p className="ex-taste">{s.taste}</p>}
            <ReadMore s={s} />
          </article>
        ))}
      </div>
    </section>
  );
}

/* =====================================================================
   PAGE
   ===================================================================== */

/** Card colour options for Room pages (temporary, while the owner chooses). */
const TONES = [
  { id: "paper", name: "White", swatch: "#fbf8f3" },
  { id: "linen", name: "Linen", swatch: "#eae2d6" },
  { id: "room", name: "Room tint", swatch: "" },
  { id: "sage", name: "Sage", swatch: "#dfe4d3" },
  { id: "kraft", name: "Kraft", swatch: "#e4d4b9" },
  { id: "ink", name: "Ink", swatch: "#2f3128" },
] as const;
type Tone = (typeof TONES)[number]["id"];

/** Explore (all Rooms), or one Room's page when `room` is given. */
export function ExplorePage({ room: only, stories, feature: given, board }: { room?: Room; stories?: Story[]; feature?: Story; board?: Story[] } = {}) {
  // `stories` comes from the database; the dummy content is only a fallback.
  const base = useMemo(() => (stories?.length ? stories : only ? storiesFor(only) : STORIES), [stories, only]);
  const feature = useMemo(
    () => given ?? (only || stories?.length ? base.find((s) => s.image && s.minutes >= 7) ?? base.find((s) => s.image) ?? base[0] : FEATURE),
    [given, only, stories, base],
  );
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [room, setRoom] = useState<Room | "All">(only ?? "All");
  const [query, setQuery] = useState("");
  const [tone, setTone] = useState<Tone>("paper");
  useEffect(() => {
    const saved = localStorage.getItem("draftloft-room-tone") as Tone | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved choice after hydration (temporary tool)
    if (saved && TONES.some((t) => t.id === saved)) setTone(saved);
  }, []);
  const pickTone = (t: Tone) => {
    setTone(t);
    localStorage.setItem("draftloft-room-tone", t);
  };
  const [order, setOrder] = useState(base);
  const [layout, setLayout] = useState(0);
  const [deal, setDeal] = useState(0); // bumps on every filter/shuffle so the grid re-deals

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return order.filter(
      (s) => (only || room === "All" || s.room === room) && (!q || `${s.title} ${s.taste} ${s.author}`.toLowerCase().includes(q)),
    );
  }, [order, room, only, query]);
  const rest = useMemo(() => base.filter((s) => s.slug !== feature.slug), [base, feature]);

  // header gets its solid bar once the page moves
  useEffect(() => {
    const h = headerRef.current;
    const on = () => h?.classList.toggle("is-scrolled", window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // page-level scroll motion 
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ex-intro > *", { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });

        gsap.set("[data-reveal]", { opacity: 0 });
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.fromTo(els, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.07, overwrite: true, clearProps: "transform" }),
        });

        ScrollTrigger.batch("[data-pop]", {
          start: "top 88%",
          once: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.08 }),
        });

        // B: gentle parallax inside the sticky frame
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) =>
          gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [] },
  );

  // re-deal the grid after filter / shuffle
  useGSAP(
    () => {
      if (!deal) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".ex-grid [data-reveal]", { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(".ex-grid [data-reveal]", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.04, overwrite: true, clearProps: "transform" });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [deal] },
  );

  // Hover / press lift, driven by GSAP with a bezier ease so it stays smooth even where the
  // OS has "animation effects" off (the global reduced-motion CSS rule zeroes CSS transitions).
  useGSAP(
    () => {
      const offs: (() => void)[] = [];
      const desktop = window.matchMedia("(min-width: 821px)").matches;
      gsap.utils.toArray<HTMLElement>("[data-lift]").forEach((el) => {
        const rot = desktop ? Number(el.dataset.rot ?? 0) : 0;
        const y = desktop ? Number(el.dataset.y ?? 0) : 0;
        gsap.set(el, { rotation: rot, y, boxShadow: SHADOW_REST });
        const to = (v: gsap.TweenVars, d = 0.7) => gsap.to(el, { ...v, duration: d, ease: LIFT_EASE, overwrite: "auto" });
        const enter = () => {
          el.style.zIndex = "3";
          to({ rotation: 0, y: y - 8, scale: 1.015, boxShadow: SHADOW_LIFT });
        };
        const leave = () => {
          el.style.zIndex = "";
          to({ rotation: rot, y, scale: 1, boxShadow: SHADOW_REST }, 0.9);
        };
        const down = () => to({ scale: 0.985, y: y - 3 }, 0.25);
        const up = () => to({ scale: 1.015, y: y - 8 }, 0.5);
        const ev: [string, () => void][] = [["pointerenter", enter], ["pointerleave", leave], ["pointerdown", down], ["pointerup", up], ["focusin", enter], ["focusout", leave]];
        ev.forEach(([n, f]) => el.addEventListener(n, f));
        offs.push(() => ev.forEach(([n, f]) => el.removeEventListener(n, f)));
      });
      return () => offs.forEach((f) => f());
    },
    { scope: root, dependencies: [deal, layout] },
  );

  // Back to top: eased scroll to 0
  useEffect(() => {
    const btn = root.current?.querySelector<HTMLButtonElement>("[data-to-top]");
    if (!btn) return;
    const go = () => {
      const st = { y: window.scrollY };
      gsap.to(st, { y: 0, duration: Math.min(1.6, 0.6 + st.y / 4000), ease: "power3.inOut", onUpdate: () => window.scrollTo(0, st.y) });
    };
    btn.addEventListener("click", go);
    return () => btn.removeEventListener("click", go);
  }, []);

  const pick = (r: Room | "All") => {
    setRoom(r);
    setDeal((d) => d + 1);
  };
  const surprise = () => {
    setOrder(shuffle(base));
    setLayout((l) => (l + 1 + Math.floor(Math.random() * (LAYOUTS.length - 1))) % LAYOUTS.length);
    setDeal((d) => d + 1);
  };


  return (
    <div
      className="landing explore"
      ref={root}
      data-tone={only ? tone : undefined}
      style={only ? { ["--room" as string]: roomColor(only) } : undefined}
    >
      <SiteHeader headerRef={headerRef} />

      <main>
        <section className="ex-sec ex-browse" aria-labelledby="ex-title">
          <div className="ex-intro">
            {only ? (
              <>
                <p className="ex-crumb">
                  <Link href="/rooms">Rooms</Link>
                </p>
                <h1 id="ex-title" style={{ ["--room" as string]: roomColor(only) }} className="ex-roomtitle">
                  {only}
                </h1>
                <p>{ROOM_LINES[only]}</p>
                <FollowRoom slug={roomSlug(only)} name={only} />
              </>
            ) : (
              <>
                <h1 id="ex-title">Explore</h1>
                <p>Stories from writers on Draftloft. Pick a Room, or let chance choose.</p>
              </>
            )}
          </div>
          {/* on phones the Room bar and the search stick together under the header */}
          <div className="ex-stick">
          <Toolbar room={room} setRoom={pick} onShuffle={surprise} linkRooms={!!only} />
          <div className="ex-search">
            <label htmlFor="room-search" className="sr-only">
              Search {only ?? "Explore"} stories
            </label>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="m13.2 13.2 3.8 3.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <input
              id="room-search"
              type="search"
              placeholder={only ? `Search ${only} by title, idea or writer` : "Search stories by title, idea or writer"}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDeal((d) => d + 1);
              }}
              autoComplete="off"
            />
            {query && (
              <span className="ex-search__count" aria-live="polite">
                {items.length} {items.length === 1 ? "story" : "stories"}
              </span>
            )}
          </div>
          </div>
          <div className="ex-grid" aria-live="polite">
            {items.length ? (
              <PinboardGrid items={items} layout={layout} />
            ) : (
              <p className="ex-empty">
                No stories {only ? `in ${only}` : room === "All" ? "here" : `in ${room}`} match &ldquo;{query}&rdquo;. Try a shorter word, or{" "}
                <button type="button" onClick={() => setQuery("")}>
                  clear the search
                </button>
                .
              </p>
            )}
          </div>
        </section>

        <FeatureB s={feature} />
        <MixB stories={board?.length ? board.filter((s) => s.slug !== feature.slug) : rest} />
      </main>

      <SiteFooter />

      {only && (
        <div className="tone-pick" role="group" aria-label="Card colour (for testing)">
          {TONES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tone === t.id}
              aria-label={`${t.name} cards`}
              title={t.name}
              onClick={() => pickTone(t.id)}
              style={{ background: t.swatch || roomColor(only) }}
            />
          ))}
        </div>
      )}

    </div>
  );
}
