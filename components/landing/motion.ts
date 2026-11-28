import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExpoScaleEase } from "gsap/EasePack";
import type { Stencil } from "./hero-stencil";
import type { BookState } from "./gl/book-scene";

gsap.registerPlugin(ScrollTrigger, CustomEase, ExpoScaleEase);

/**
 * One motion language for the whole page. Every section takes its easing and
 * rhythm from here, so the tear, the reveal and the book read as one piece.
 *
 * Rules the timelines below follow:
 *  - every scroll-linked tween lives in ONE timeline per pinned scene, scrubbed;
 *  - start values are set explicitly, so scrolling back lands exactly on frame 0;
 *  - only transform / opacity / clip-path are animated;
 *  - each build function returns its own cleanup.
 */
export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  lift: "power2.in", // paper is heavy at rest and accelerates once it lets go
} as const;

// Measured feel of a page turning: most of the swing in the first half, then a soft landing.
CustomEase.create("pageTurn", "M0,0 C0.5,0 0.12,1 1,1");

/* ==========================================================================
   Sections 01 + 02 — through the full stop
   ========================================================================== */

export const STORY_SCROLL_VH = 3.4;

/**
 * One pinned, scrubbed scene. The headline is a stencil; the supporting copy
 * leaves together, then the camera zooms into the full stop of "blank page."
 * with an exponential ease (constant perceived speed at any scale) until the
 * dot fills the stage and section 02 is inside it.
 */
export function buildStoryTimeline(story: HTMLElement, stencil: Stencil, opts: { intro: boolean } = { intro: true }) {
  const q = gsap.utils.selector(story);
  const support = q("[data-hero-item]:not(.hero-title)");
  const cue = q("[data-hero-cue]");
  const photo = q("[data-hero-photo]");
  const photoImg = q("[data-hero-photo-img]");
  const svg = q("[data-hero-stencil]");
  const revealBg = q("[data-reveal-bg]");
  const head = q("[data-reveal-head]");
  const chars = q("[data-char]");
  const inner = q(".reveal__inner");
  const cols = q("[data-col]") as HTMLElement[];
  const cap = q("[data-reveal-cap]");

  // Entrance, once per visit: the cut-outs rise into place as a wave (lead), the copy follows in one beat (support).
  const intro = gsap.timeline({ defaults: { ease: EASE.out } });
  intro.fromTo(
    stencil.words,
    { y: 34, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, stagger: { each: 0.09, ease: "power1.in" } },
    0.1,
  );
  intro.fromTo(support, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.55);
  intro.fromTo(photoImg, { scale: 1.12 }, { scale: 1.04, duration: 2.4, ease: "power2.out" }, 0);
  // Reduced motion: no autoplaying entrance, everything simply starts in place.
  if (!opts.intro) intro.progress(1);

  const S = stencil.scaleMax;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: story,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * STORY_SCROLL_VH)}`,
      pin: true,
      scrub: 0.9,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Support exits together (exits are simultaneous), clearing the stage for the lead.
  tl.to(cue, { autoAlpha: 0, duration: 0.3 }, 0);
  tl.to(support, { y: -40, autoAlpha: 0, duration: 1, ease: "power2.in" }, 0);

  // Lead: into the full stop.
  tl.fromTo(
    stencil.zoom,
    { scale: 1 },
    { scale: S, svgOrigin: `${stencil.origin.x} ${stencil.origin.y}`, duration: 4.1, ease: `expoScale(1, ${S})` },
    0.5,
  );
  // Carried: the photograph behind the letters drifts the other way, so the cut reads as depth.
  tl.fromTo(photoImg, { scale: 1.04, yPercent: 0 }, { scale: 1.18, yPercent: -4, duration: 4.6, ease: "power1.in" }, 0);
  // The paper's cast shadow inside the letters is only legible while they are small.
  tl.to(svg, { "--cut-shadow": 0, duration: 1.2 }, 1.6);

  // Hand-off: inside the dot, the photograph gives way to section 02.
  tl.set(revealBg, { scale: 1.12, transformOrigin: "50% 50%" }, 0);
  tl.to(photo, { autoAlpha: 0, duration: 0.9, ease: "power1.inOut" }, 3.7);
  tl.to(revealBg, { scale: 1, duration: 3.2, ease: "power2.out" }, 3.7);
  tl.set(svg, { autoAlpha: 0 }, 4.6);

  // Section 02: the headline is inked in, then the chapters.
  tl.set(head, { autoAlpha: 1 }, 0);
  tl.fromTo(
    chars,
    { opacity: 0, y: 10, filter: "blur(6px)" },
    { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.04, ease: "power2.out" },
    4.1,
  );
  tl.fromTo(inner, { y: 50 }, { y: 0, duration: 3, ease: "power2.out" }, 3.8);

  cols.forEach((col, i) => {
    const clip = col.querySelector<HTMLElement>("[data-col-clip]");
    const ghost = col.querySelector<HTMLElement>("[data-col-ghost]");
    const words = col.querySelectorAll("[data-word]");
    if (clip) {
      tl.fromTo(
        clip,
        { clipPath: "inset(0 0 100% 0)", y: 60 + i * 14 },
        { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1.8, ease: EASE.out },
        5 + i * 0.3,
      );
    }
    if (ghost) {
      tl.fromTo(ghost, { y: 100 + i * 30, autoAlpha: 0 }, { y: -24 - i * 10, autoAlpha: 1, duration: 4, ease: "power1.out" }, 4.8 + i * 0.25);
    }
    tl.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.04, duration: 0.45 }, 5.8 + i * 0.6);
  });

  tl.fromTo(cap, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, ease: EASE.out }, 8.4);
  // Hold on the finished page so it can be read before the pin releases.
  tl.to({}, { duration: 1.4 }, 9.4);

  return () => {
    intro.kill();
    tl.scrollTrigger?.kill();
    tl.kill();
  };
}

/* ==========================================================================
   Section 03 — the book
   ========================================================================== */

const TURN = 640; // px of scroll per leaf
const HOLD_START = 380; // closed cover, settling before it opens
const HOLD_END = 420; // last spread, held before the pin releases

export function buildBookTimeline(section: HTMLElement) {
  const q = gsap.utils.selector(section);
  const stage = q("[data-book-stage]")[0] as HTMLElement;
  const book = q("[data-book]")[0] as HTMLElement;
  const spine = q("[data-spine]")[0];
  const ground = q("[data-ground]")[0];
  const counter = q("[data-counter]")[0];
  const hinges = q("[data-hinge]") as HTMLElement[];
  if (!stage || !book || hinges.length === 0) return () => {};

  const TURNS = hinges.length - 1; // the last leaf stays put as the right-hand page of the final spread
  const leafEls = hinges.map((h) => h.closest<HTMLElement>("[data-leaf]") as HTMLElement);
  const total = HOLD_START + TURNS * TURN + HOLD_END;
  const start = HOLD_START / TURN;

  // Only the live (strip 0) link on the visible right-hand page is reachable by keyboard.
  const links = q("[data-book-link]").filter((el) => !el.closest("[inert]")) as HTMLAnchorElement[];
  links.forEach((l) => (l.tabIndex = -1));
  let lastIndex = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${total}`,
      pin: stage,
      scrub: 0.9,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const elapsed = self.progress * total;
        const index = Math.min(TURNS, Math.max(0, Math.floor((elapsed - HOLD_START) / TURN) + 1));
        if (index === lastIndex) return;
        lastIndex = index;
        if (counter) counter.textContent = `${String(index).padStart(2, "0")} / 0${TURNS}`;
        links.forEach((l, i) => (l.tabIndex = i === index - 1 ? 0 : -1));
      },
    },
  });

  // The closed book sits centred and slightly tipped toward the reader; it settles as it opens.
  const drift = start * 0.85;
  tl.fromTo(
    book,
    { xPercent: -25, rotationX: 16, rotationZ: -2.4, scale: 0.95, y: 26 },
    { xPercent: 0, rotationX: 4, rotationZ: 0, scale: 1, y: 0, duration: drift, ease: "power2.out" },
    0,
  );
  tl.fromTo(spine, { opacity: 0 }, { opacity: 1, duration: start * 0.5, ease: "power1.out" }, drift);
  tl.fromTo(ground, { scaleX: 0.5 }, { scaleX: 1, duration: start + TURNS * 0.6, ease: "power1.inOut" }, 0);

  // Curvature of the free edge relative to the strip before it, at the peak of a turn.
  const PEAK = [0, 9, 15];

  hinges.slice(0, TURNS).forEach((hinge, i) => {
    const at = start + i;
    const strips = Array.from(hinge.querySelectorAll<HTMLElement>("[data-strip]"));
    const bends = Array.from(hinge.querySelectorAll<HTMLElement>("[data-bend]"));

    // The leaf swings on the spine…
    tl.to(hinge, { rotationY: -180, duration: 1, ease: "pageTurn" }, at);
    // …and its outer strips trail behind the spine edge, then relax as it lands flat.
    strips.forEach((strip, j) => {
      if (j === 0) return;
      tl.to(strip, { rotationY: PEAK[j] ?? 12, duration: 0.46, ease: "sine.out" }, at + 0.02);
      tl.to(strip, { rotationY: 0, duration: 0.54, ease: "sine.inOut" }, at + 0.48);
    });
    // Shading follows the curvature.
    tl.to(bends, { opacity: 0.2, duration: 0.46, ease: "sine.out" }, at + 0.02);
    tl.to(bends, { opacity: 0, duration: 0.54, ease: "sine.inOut" }, at + 0.48);

    // Once past 90° the leaf belongs on top of everything that turned before it.
    tl.set(leafEls[i], { zIndex: 60 + i }, at + 0.5);

    // Cast shadows: the turning leaf darkens the page it uncovers, then the page it lands on.
    const beneathR = q(`[data-cast-r="${i + 1}"]`);
    const beneathL = q(`[data-cast-l="${i - 1}"]`);
    if (beneathR.length) {
      tl.to(beneathR, { opacity: 0.55, duration: 0.4, ease: "sine.out" }, at + 0.05);
      tl.to(beneathR, { opacity: 0, duration: 0.45, ease: "sine.in" }, at + 0.45);
    }
    if (beneathL.length) {
      tl.to(beneathL, { opacity: 0.6, duration: 0.45, ease: "sine.out" }, at + 0.5);
      tl.to(beneathL, { opacity: 0, duration: 0.3, ease: "sine.in" }, at + 0.95);
    }
  });

  tl.to({}, { duration: HOLD_END / TURN }, start + TURNS);

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
  };
}

/* ==========================================================================
   Section 03 — the WebGL book (same rhythm as the DOM book above)
   ========================================================================== */


export type BookDriver = { render: (s: BookState) => void; leaves: number };

export function buildBookGLTimeline(section: HTMLElement, driver: BookDriver, onIndex: (i: number) => void) {
  const stage = section.querySelector<HTMLElement>("[data-book-stage]");
  if (!stage) return () => {};
  const TURNS = driver.leaves - 1;
  const total = HOLD_START + TURNS * TURN + HOLD_END;
  const start = HOLD_START / TURN;
  const leaves = Array.from({ length: driver.leaves }, () => ({ t: 0 }));
  const pose = { settle: 0 };
  const draw = () => driver.render({ turns: leaves.map((l) => l.t), settle: pose.settle } satisfies BookState);
  let lastIndex = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: draw,
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${total}`,
      pin: stage,
      scrub: 0.9,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const elapsed = self.progress * total;
        const index = Math.min(TURNS, Math.max(0, Math.floor((elapsed - HOLD_START) / TURN + 0.5)));
        if (index !== lastIndex) {
          lastIndex = index;
          onIndex(index);
        }
      },
    },
  });

  // The closed book arrives tipped toward the reader and settles flat as the cover lifts.
  tl.fromTo(pose, { settle: 0 }, { settle: 1, duration: start + 0.6, ease: "power2.out" }, 0);
  for (let i = 0; i < TURNS; i++) {
    // The cover is a board: slower and heavier than paper.
    const dur = i === 0 ? 1.1 : 1;
    tl.fromTo(leaves[i], { t: 0 }, { t: 1, duration: dur, ease: "pageTurn" }, start + i);
  }
  tl.to({}, { duration: HOLD_END / TURN }, start + TURNS);
  draw();
  onIndex(0);

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
  };
}

/* ==========================================================================
   Section 04 — notebooks on the desk
   ========================================================================== */

export function buildWorks(section: HTMLElement) {
  const q = gsap.utils.selector(section);
  const kills: Array<() => void> = [];
  const track = (t: gsap.core.Tween | gsap.core.Timeline) => kills.push(() => { t.scrollTrigger?.kill(); t.kill(); });

  track(
    gsap.fromTo(
      q("[data-works-head] > *"),
      { autoAlpha: 0, y: 30, clipPath: "inset(0 0 100% 0)" },
      {
        autoAlpha: 1, y: 0, clipPath: "inset(0 0 0% 0)", stagger: 0.12, duration: 1.2, ease: EASE.out,
        scrollTrigger: { trigger: section, start: "top 70%", toggleActions: "play none none reverse" },
      },
    ),
  );

  (q("[data-nb]") as HTMLElement[]).forEach((nb, i) => {
    const obj = nb.querySelector<HTMLElement>("[data-nb-obj]");
    const meta = nb.querySelector<HTMLElement>("[data-nb-meta]");
    const depth = Number(nb.dataset.depth ?? 1);
    if (!obj) return;
    // Set down on the desk: it arrives tipped and high, then lies flat as it reaches its place.
    track(
      gsap.fromTo(
        obj,
        { y: 160 + i * 40, rotationX: 28, rotationZ: (i % 2 ? 1 : -1) * 6, autoAlpha: 0 },
        {
          y: 0, rotationX: 0, rotationZ: 0, autoAlpha: 1, ease: "power2.out",
          scrollTrigger: { trigger: nb, start: "top 98%", end: "top 52%", scrub: 0.7 },
        },
      ),
    );
    // Then each object drifts at its own depth while the desk scrolls past.
    track(
      gsap.fromTo(
        nb,
        { yPercent: 6 * depth },
        { yPercent: -6 * depth, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } },
      ),
    );
    if (meta) {
      track(
        gsap.fromTo(
          meta,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out, scrollTrigger: { trigger: nb, start: "top 62%", toggleActions: "play none none reverse" } },
        ),
      );
    }
  });

  return () => kills.forEach((fn) => fn());
}

/* ==========================================================================
   Reduced motion: no pins, no movement, no zoom. Content simply fades in as it
   arrives, so the page still feels attended to without anything travelling.
   ========================================================================== */

export function buildCalm(root: HTMLElement) {
  const targets = root.querySelectorAll<HTMLElement>(
    ".reveal__head, [data-col], .reveal__cap, .book-head, .book, [data-works-head], [data-nb]",
  );
  const triggers = ScrollTrigger.batch(targets, {
    start: "top 88%",
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, duration: 0.6, stagger: 0.08, ease: "power1.out", overwrite: true }),
  });
  gsap.set(targets, { autoAlpha: 0 });
  return () => {
    triggers.forEach((t) => t.kill());
    gsap.set(targets, { clearProps: "opacity,visibility" });
  };
}
