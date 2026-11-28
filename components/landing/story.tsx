import { Fragment } from "react";
import Link from "next/link";
import { ArrowIcon } from "../site/arrow-icon";

const columns = [
  {
    n: "I",
    title: "A blank page",
    text: "Every piece begins as nothing: an opening line, a crossed-out title, a sheet no one has read yet.",
  },
  {
    n: "II",
    title: "The draft",
    text: "A clean editor keeps the work in front of you. Tags, cover and notes stay close, never loud.",
  },
  {
    n: "III",
    title: "The reader",
    text: "Published pages are fast, ad-free and set for reading, with room for reactions and highlights.",
  },
  {
    n: "IV",
    title: "The keeping",
    text: "Follows, bookmarks and quiet analytics help a story find the people who will keep it.",
  },
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span data-word key={i}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/** Letters wrapped for the inking animation; words stay unbreakable. Screen readers get the h2 label. */
function Ink({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {text.split(" ").map((word, w, all) => (
        <Fragment key={w}>
          <span className="ink-word">
            {[...word].map((ch, i) => (
              <span data-char key={i}>
                {ch}
              </span>
            ))}
          </span>
          {w < all.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * Sections 01 and 02 share one stage.
 *
 * The hero headline is cut out of the paper like a stencil: its letters are
 * windows onto a photograph of book pages. Scrolling zooms into the full stop
 * at the end of "blank page." until it swallows the screen, and section 02 is
 * waiting inside it: the sentence ends, the story begins.
 *
 * Layers, bottom to top: section 02 · the photograph · the paper stencil (SVG
 * mask, drawn from the live h1's layout) · the hero copy.
 */
export function Story() {
  return (
    <div className="story" data-story>
      {/* Section 02 — underneath the paper */}
      <section className="reveal" id="unfold" aria-labelledby="unfold-title">
        <div className="reveal__bg" data-reveal-bg aria-hidden="true" />
        <div className="reveal__inner">
          <div className="reveal__head" data-reveal-head>
            <p className="kicker">Fig. 1</p>
            <h2 id="unfold-title" aria-label="Something ordinary, made meaningful.">
              <Ink text="Something ordinary, made meaningful." />
            </h2>
          </div>

          <div className="cols">
            {columns.map((col, i) => (
              <article className="col" data-col key={col.n}>
                <span className="col__ghost" data-col-ghost aria-hidden="true">
                  {col.n}
                </span>
                <div className="col__clip" data-col-clip>
                  <span className="col__num">{col.n}</span>
                  <h3 className="col__title">{col.title}</h3>
                  <p className="col__text">
                    <Words text={col.text} />
                  </p>
                  {i === columns.length - 1 && (
                    <Link className="cta cta--accent cta--solid col__cta" href="/signup">
                      <span className="cta__label">Begin yours</span>
                      <span className="cta__mark">
                        <ArrowIcon />
                      </span>
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>

          <p className="reveal__cap" data-reveal-cap>
            From crumpled draft to published story.
          </p>
        </div>
      </section>

      {/* What the letters look onto: open book pages, toned into the house olive. */}
      <div className="hero-photo" data-hero-photo aria-hidden="true">
        <div className="hero-photo__img" data-hero-photo-img />
      </div>

      {/* The paper, with the headline cut out of it. Built by hero-stencil.ts from the h1 below. */}
      <svg className="hero-stencil" data-hero-stencil aria-hidden="true" focusable="false" />

      {/* Section 01 */}
      <section className="hero" id="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="kicker" data-hero-item>
            A house for reading &amp; writing
          </p>
          <h1 className="hero-title" id="hero-title" data-hero-item>
            Every story begins with a <em>blank page.</em>
          </h1>
          <p className="hero-lede" data-hero-item>
            Draftloft is a quiet place to write, publish and read — where a crumpled draft can become
            something worth keeping.
          </p>
          <div className="hero-actions" data-hero-item>
            <Link className="cta cta--accent cta--solid" href="/signup">
              <span className="cta__label">Start writing</span>
              <span className="cta__mark">
                <ArrowIcon />
              </span>
            </Link>
            <Link className="cta cta--accent" href="/feed">
              <span className="cta__label">Read the feed</span>
              <span className="cta__mark">
                <ArrowIcon />
              </span>
            </Link>
          </div>
        </div>

        <div className="hero-contents" data-hero-item aria-hidden="true">
          <p className="kicker">In this issue</p>
          <ol>
            {columns.map((c) => (
              <li key={c.n}>
                <span>{c.n}</span>
                {c.title}
              </li>
            ))}
          </ol>
        </div>

        <p className="hero-cue" data-hero-cue aria-hidden="true">
          <span /> Scroll into the page
        </p>
      </section>
    </div>
  );
}
