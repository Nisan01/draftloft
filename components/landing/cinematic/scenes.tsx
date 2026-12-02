import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowIcon } from "../../site/arrow-icon";
import { RoomIcons } from "./room-icons";
import { READING_MODES, ROOM_IMAGES, ROOMS, STORIES, modeOf } from "./content";

/**
 * The five scenes as real, readable content. With motion they are stacked inside the sticky
 * viewport and choreographed by the journey; without it (reduced motion, no WebGL, no JS) they
 * are simply a well-set page, top to bottom.
 */

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow" data-fade>
      <span className="eyebrow__n">{n}</span>
      {children}
    </p>
  );
}

function Cta({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) {
  return (
    <Link className={`cta cta--accent ${solid ? "cta--solid" : ""}`} href={href}>
      <span className="cta__label">{children}</span>
      <span className="cta__mark">
        <ArrowIcon />
      </span>
    </Link>
  );
}

/** Drawn shelf for visitors without the WebGL loft. */
function ShelfArt() {
  const spines = [62, 80, 70, 90, 58, 84, 76, 66, 92, 72, 60, 86, 74, 68];
  const tones = ["#37372F", "#8B9A6E", "#EAE2D6", "#C9B79C", "#5A6840", "#A3563B", "#B9A27F", "#7E8B9A"];
  return (
    <div className="shelf-art" aria-hidden="true">
      {[0, 1].map((row) => (
        <div className="shelf-art__row" key={row}>
          {spines.map((h, i) => (
            <span key={i} style={{ height: `${h - row * 6}%`, background: tones[(i * 3 + row) % tones.length] }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function HeroScene() {
  return (
    <section className="scene scene--hero" data-scene="0" aria-labelledby="hero-title">
      <div className="scene__col">
        <Eyebrow n="01">A loft for readers &amp; writers</Eyebrow>
        <h1 className="display hero-title" id="hero-title" data-hero-title>
          <span className="hero-title__line">Where stories</span>
          <span className="hero-title__line">
            are <em>found</em>
          </span>
          <span className="hero-title__line">
            &amp; <em>written.</em>
          </span>
        </h1>
        <p className="lede" data-fade>
          Draftloft is a free, quiet place to read thoughtful writing, wander rooms of the topics you love, and publish your own.
        </p>
      </div>
      <ShelfArt />
    </section>
  );
}

export function DiscoverScene() {
  return (
    <section className="scene scene--discover" data-scene="1" aria-labelledby="discover-title">
      <div className="scene__col">
        <Eyebrow n="02">Discover</Eyebrow>
        <h2 className="display scene-title" id="discover-title" data-split>
          Pull any book <em>off the shelf.</em>
        </h2>
        {/* The distinguishing feature: every story can be read in the palette the reader prefers. */}
        <div className="feature" data-fade>
          <p className="feature__label">Read your way</p>
          <p className="feature__text">Choose a reading mode once and every story follows it, from warm Amber to High contrast.</p>
          <ul className="feature__modes" aria-label="Reading modes">
            {READING_MODES.map((m) => (
              <li key={m.key} style={{ "--m-bg": m.bg, "--m-accent": m.accent } as CSSProperties}>
                <span aria-hidden="true" />
                {m.label}
              </li>
            ))}
          </ul>
        </div>
        {/* Each story pulled from the shelf is shown in a different reading mode. */}
        <ol className="reads">
          {STORIES.map((s, i) => {
            const m = modeOf(s.mode);
            return (
              <li
                className={`read read--${s.format} read--${m.key}`}
                data-preview={i}
                key={s.title}
                style={{ "--m-bg": m.bg, "--m-fg": m.fg, "--m-muted": m.muted, "--m-accent": m.accent } as CSSProperties}
              >
                <p className="read__kicker">
                  <span className="read__mode">
                    <span className="read__dots" aria-hidden="true">
                      {READING_MODES.map((d) => (
                        <i key={d.key} className={d.key === m.key ? "is-on" : ""} style={{ background: d.accent }} />
                      ))}
                    </span>
                    {m.label} mode
                  </span>
                  <span>
                    {s.tag} · {s.read}
                  </span>
                </p>
                {s.format === "photo" && (
                  <div className="read__row">
                    <span className="read__thumb">
                      <Image src={s.image} alt="" fill sizes="96px" loading="eager" fetchPriority="low" />
                    </span>
                    <div>
                      <h3 className="read__title">{s.title}</h3>
                      <p className="read__caption">{s.excerpt}</p>
                    </div>
                  </div>
                )}
                {s.format === "quote" && (
                  <>
                    <blockquote className="read__quote">{s.excerpt}</blockquote>
                    <h3 className="read__title read__title--small">{s.title}</h3>
                  </>
                )}
                {s.format === "excerpt" && (
                  <>
                    <h3 className="read__title">{s.title}</h3>
                    <p className="read__excerpt">{s.excerpt}</p>
                  </>
                )}
                <p className="read__foot">
                  <span>
                    by <em>{s.author}</em>
                  </span>
                  <Link href={s.href} className="read__more">
                    Read more
                    <ArrowIcon />
                  </Link>
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function RoomsScene() {
  return (
    <section className="scene scene--rooms" data-scene="2" aria-labelledby="rooms-title">
      {/* Each Room's photos, swapped in with that Room's own entrance as the visitor reaches it. */}
      <div className="gallery" data-gallery aria-hidden="true">
        {ROOMS.map((r, i) => (
          <div className={`gallery__set gallery__set--${r.slug}`} data-gallery-set={i} key={r.slug}>
            {ROOM_IMAGES[r.slug].map((src, k) => (
              <figure className={`gallery__shot gallery__shot--${k}`} data-shot key={src}>
                {/* Eager but low priority: these sit in hidden layers, so lazy loading would fetch them mid-entrance. */}
                <Image src={src} alt="" fill sizes="(max-width: 819px) 60vw, 30vw" loading="eager" fetchPriority="low" />
              </figure>
            ))}
            <RoomIcons slug={r.slug} />
            <span className="gallery__tag" data-shot-tag style={{ "--room": r.color } as CSSProperties}>
              Room 0{i + 1} · {r.name}
            </span>
          </div>
        ))}
      </div>
      <div className="scene__col">
        <Eyebrow n="03">Rooms</Eyebrow>
        <h2 className="display scene-title" id="rooms-title" data-split>
          Every interest <em>has a room.</em>
        </h2>
        <ul className="rooms">
          {ROOMS.map((r, i) => (
            <li className="room" data-room={i} key={r.slug} style={{ "--room": r.color } as CSSProperties}>
              <Link href={`/rooms/${r.slug}`} className="room__link">
                <span className="room__n">0{i + 1}</span>
                <span className="room__name">{r.name}</span>
              </Link>
              <p className="room__line">{r.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = ["Open a blank page", "Give it a title", "Publish it to the loft"];

export function WriteScene() {
  return (
    <section className="scene scene--write" data-scene="3" aria-labelledby="write-title">
      <div className="scene__col">
        <Eyebrow n="04">Write</Eyebrow>
        <h2 className="display scene-title" id="write-title" data-split>
          Then, write <em>your own.</em>
        </h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li className="step" data-step={i} key={s}>
              <span className="step__n">0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <div className="draft-chip" data-fade>
          <span className="draft-chip__dot" aria-hidden="true" />
          <span data-status>Draft · saved just now</span>
        </div>
        <p className="lede lede--small" data-fade>
          A calm editor that stays out of the way. Anyone with an account can publish.
        </p>
      </div>
    </section>
  );
}

export function FinalScene() {
  return (
    <section className="scene scene--final" data-scene="4" aria-labelledby="final-title">
      <div className="scene__col">
        <Eyebrow n="05">Your shelf</Eyebrow>
        <h2 className="display final-title" id="final-title" data-split>
          Your story <em>belongs</em> on the shelf.
        </h2>
        <p className="lede" data-fade>
          Free for every reader and every writer. No ads and no noise, just the work.
        </p>
        <div className="actions" data-fade>
          <Cta href="/feed" solid>
            Explore stories
          </Cta>
          <Cta href="/signup">Start writing</Cta>
        </div>
      </div>
      <ShelfArt />
    </section>
  );
}
