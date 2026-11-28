import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "../site/arrow-icon";
import { SPREADS } from "./selected-work";

/** Each notebook is bound differently, so the three read as objects, not a card row. */
const BINDINGS = [
  { cover: "olive", band: true, depth: 1.4, tilt: -2.2 },
  { cover: "kraft", band: false, depth: 0.6, tilt: 1.6 },
  { cover: "cream", band: false, depth: 1, tilt: -0.8 },
] as const;

/**
 * Section 04. After the book has been read through, the same three pieces lie
 * on the desk as the notebooks they came from. Pick one up: the cover lifts on
 * hover or focus and shows the first page.
 */
export function Works() {
  return (
    <section className="works" id="works" aria-labelledby="works-title">
      <div className="works__in">
        <header className="works__head" data-works-head>
          <h2 id="works-title">
            Pick one <em>up.</em>
          </h2>
          <p>Three pieces from this season&rsquo;s notebook, each a full read, each kept by the people who found it.</p>
        </header>

        <ol className="works__desk">
          {SPREADS.map((s, i) => {
            const b = BINDINGS[i];
            return (
              <li
                className={`nb nb--${i + 1}`}
                data-nb
                data-depth={b.depth}
                key={s.n}
                style={{ ["--tilt" as string]: `${b.tilt}deg` }}
              >
                <Link className="nb__link" href={s.href} aria-labelledby={`nb-title-${s.n}`}>
                  <div className="nb__tilt">
                  <div className="nb__obj" data-nb-obj>
                    <span className="nb__shadow" aria-hidden="true" />
                    <span className="nb__pages" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <div className="nb__inside" aria-hidden="true">
                      <span className="nb__inside-tag">{s.tag}</span>
                      <p>{s.deck}</p>
                      <span className="nb__rule" />
                      <span className="nb__rule" />
                      <span className="nb__rule nb__rule--short" />
                    </div>
                    <div className={`nb__cover nb__cover--${b.cover}`}>
                      <div className="nb__photo">
                        <Image alt="" fill sizes="(max-width: 900px) 70vw, 30vw" src={s.image} className="object-cover" />
                        <i className="nb__tape nb__tape--a" />
                        <i className="nb__tape nb__tape--b" />
                      </div>
                      <div className="nb__label">
                        <span>{s.tag}</span>
                        <span>No. {s.n}</span>
                      </div>
                      {b.band && <i className="nb__band" aria-hidden="true" />}
                    </div>
                  </div>
                  </div>

                  <div className="nb__meta" data-nb-meta>
                    <h3 id={`nb-title-${s.n}`}>{s.title}</h3>
                    <p>{s.caption}</p>
                    <span className="nb__read">
                      Read the piece
                      <ArrowIcon />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
