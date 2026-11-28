import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "../site/arrow-icon";

const photo = (id: string, w: number, h: number, q = 80) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=${q}`;

export const SPREADS = [
  {
    n: "01",
    tag: "Travel",
    title: "Notes from a town that keeps its own time",
    deck: "Three weeks in a valley where the post office still closes for lunch and nobody apologises for it.",
    meta: [
      ["Ref.", "01"],
      ["Year", "2026"],
      ["Edition", "V1"],
    ],
    caption: "Valley road, late September.",
    image: photo("photo-1464822759023-fed622ff2c3b", 900, 1200),
    href: "/feed",
  },
  {
    n: "02",
    tag: "Engineering",
    title: "The maintenance layer nobody budgets for",
    deck: "Every internal tool is a promise to keep it alive. Most teams only price the first half.",
    meta: [
      ["Ref.", "02"],
      ["Year", "2026"],
      ["Edition", "V1"],
    ],
    caption: "Desk study, second pass.",
    image: photo("photo-1516321318423-f06f85e504b3", 900, 1200),
    href: "/feed",
  },
  {
    n: "03",
    tag: "Essays",
    title: "What we keep when we stop keeping everything",
    deck: "A room, a shelf, a box of letters. On editing a life down to the things that still answer.",
    meta: [
      ["Ref.", "03"],
      ["Year", "2026"],
      ["Edition", "V1"],
    ],
    caption: "The room, before it was cleared.",
    image: photo("photo-1522771739844-6a9f6d5f14af", 900, 1200),
    href: "/feed",
  },
] as const;

type Spread = (typeof SPREADS)[number];

/** Each leaf is cut into this many vertical strips, hinged one after another, so it can bend. */
export const STRIPS = 3;

function BookCover() {
  return (
    <div className="book-page book-page--cover">
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-baseline justify-between">
          <span className="book-deboss font-display text-[1.2em] tracking-[-0.02em]">Draftloft</span>
          <span className="text-[0.6em] uppercase tracking-[0.24em] opacity-70">2026</span>
        </div>
        <div>
          <p className="text-[0.6em] uppercase tracking-[0.28em] opacity-70">Selected work</p>
          <p className="book-deboss font-display mt-[0.7em] text-[2.15em] leading-[0.94] tracking-[-0.035em]">
            Three rooms,
            <br />
            three stories.
          </p>
        </div>
        <span className="text-[0.58em] uppercase tracking-[0.22em] opacity-70">Vol. 01</span>
      </div>
    </div>
  );
}

function PageLeft({ spread }: { spread: Spread }) {
  return (
    <div className="book-page book-page--left">
      <div className="flex h-full flex-col">
        <div className="flex items-baseline justify-between text-[0.6em] uppercase tracking-[0.22em]">
          <span className="book-accent">{spread.tag}</span>
          <span className="opacity-45">Ref. {spread.n}</span>
        </div>
        <span className="mt-[1.2em] block h-px w-[3.2em] bg-current opacity-20" aria-hidden="true" />
        <h3 className="font-display mt-[1em] text-[1.85em] leading-[1.02] tracking-[-0.03em]">{spread.title}</h3>
        <p className="book-body mt-[0.9em] text-[0.9em] leading-[1.55] opacity-70">{spread.deck}</p>
        <dl className="mt-auto space-y-[0.4em] text-[0.62em] uppercase tracking-[0.18em] opacity-50">
          {spread.meta.map(([label, value]) => (
            <div className="flex items-baseline gap-[0.6em]" key={label}>
              <dt className="w-[5.6em]">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function PageRight({ spread, live }: { spread: Spread; live: boolean }) {
  return (
    <div className="book-page book-page--right">
      <div className="flex h-full flex-col">
        <div className="relative flex-1 overflow-hidden rounded-[2px] bg-[#e6dfcd]">
          <Image
            alt={live ? `${spread.tag} story cover` : ""}
            className="object-cover"
            fill
            sizes="(max-width: 768px) 44vw, 420px"
            src={spread.image}
          />
          <div className="book-photo-wash absolute inset-0" />
        </div>
        <div className="mt-[0.9em] flex items-end justify-between gap-[1em] border-t border-current/15 pt-[0.7em]">
          <p className="book-body text-[0.68em] leading-[1.4] opacity-60">{spread.caption}</p>
          <Link
            className="book-link"
            data-book-link
            href={spread.href}
            tabIndex={-1}
            aria-label={live ? `Read: ${spread.title}` : undefined}
          >
            <span>Read</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}

function BookEnd() {
  return (
    <div className="book-page book-page--cover">
      <div className="flex h-full flex-col justify-between">
        <span className="text-[0.6em] uppercase tracking-[0.24em] opacity-70">Draftloft</span>
        <p className="book-deboss font-display text-[1.5em] leading-[1.1] tracking-[-0.03em]">
          Keep the pages you mean to return to.
        </p>
        <span className="text-[0.58em] uppercase tracking-[0.22em] opacity-60">Vol. 01 — 2026</span>
      </div>
    </div>
  );
}

type LeafProps = {
  index: number;
  z: number;
  front: (live: boolean) => React.ReactNode;
  back: (live: boolean) => React.ReactNode;
};

/**
 * One physical leaf. The same artwork is rendered three times, each copy seen
 * through a narrow window, and the windows are hinged together — that is what
 * lets the timeline curve the page mid-turn instead of swinging a rigid card.
 * Only strip 0 is exposed to assistive tech and the keyboard.
 */
function Leaf({ index, z, front, back }: LeafProps) {
  const strip = (j: number): React.ReactNode => (
    <div
      className="strip"
      data-strip={j}
      key={j}
      style={{ ["--j" as string]: j }}
      {...(j > 0 ? { inert: true, "aria-hidden": true } : {})}
    >
      <div className="strip__front">
        <div className="strip__win strip__win--f">
          {front(j === 0)}
          <i className="strip__cast strip__cast--r" data-cast-r={index} />
        </div>
        <i className="strip__bend" data-bend />
      </div>
      <div className="strip__back">
        <div className="strip__win strip__win--b">
          {back(j === 0)}
          <i className="strip__cast strip__cast--l" data-cast-l={index} />
        </div>
        <i className="strip__bend" data-bend />
      </div>
      {j < STRIPS - 1 && strip(j + 1)}
    </div>
  );

  return (
    <div className="book-leaf" data-leaf style={{ zIndex: z }}>
      <div className="book-hinge" data-hinge>
        {strip(0)}
      </div>
    </div>
  );
}

export function SelectedWork() {
  const leaves: Array<Pick<LeafProps, "front" | "back">> = [
    { front: () => <BookCover />, back: () => <PageLeft spread={SPREADS[0]} /> },
    { front: (l) => <PageRight spread={SPREADS[0]} live={l} />, back: () => <PageLeft spread={SPREADS[1]} /> },
    { front: (l) => <PageRight spread={SPREADS[1]} live={l} />, back: () => <PageLeft spread={SPREADS[2]} /> },
    { front: (l) => <PageRight spread={SPREADS[2]} live={l} />, back: () => <BookEnd /> },
  ];

  return (
    <section className="book-section" id="notebook" data-book-section aria-labelledby="selected-work-title">
      <div className="book-lip" aria-hidden="true" />
      <div className="book-stage" data-book-stage>
        <div className="book-wash" aria-hidden="true" />

        <header className="book-head">
          <p className="kicker">Selected work</p>
          <div className="book-head__row">
            <h2 id="selected-work-title">Three spreads from the notebook.</h2>
            <p className="book-head__hint">Scroll to turn</p>
          </div>
        </header>

        <div className="book-perspective">
          <div className="book-gl" data-book-gl aria-hidden="true">
            <canvas />
          </div>
          <div className="book" data-book>
            <div className="book-ground" data-ground aria-hidden="true" />
            <div className="book-edge" aria-hidden="true" />
            {leaves.map((leaf, i) => (
              <Leaf front={leaf.front} back={leaf.back} index={i} key={i} z={leaves.length - i} />
            ))}
            <div className="book-spine" data-spine aria-hidden="true" />
          </div>
        </div>

        <div className="book-hud">
          <span className="book-hud__now" aria-live="polite">
            <span data-book-now>Scroll to turn the page</span>
            <Link className="book-link book-hud__link" data-book-current href="/feed" hidden>
              <span>Read</span>
              <ArrowIcon />
            </Link>
          </span>
          <span className="tabular-nums" data-counter>
            00 / 03
          </span>
        </div>
      </div>
    </section>
  );
}
