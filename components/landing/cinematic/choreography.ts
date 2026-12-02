import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ROOMS } from "./content";
import { ROOMS_START, ROOM_STEP, activeRoom, featuredWindow, span, writeStep } from "./journey";

gsap.registerPlugin(SplitText);

/**
 * The typography half of the journey. Each scene gets ONE paused timeline laid out on the P axis
 * itself (a tween at position 1.2 happens at P = 1.2), and `drive(P)` simply seeks it. No
 * ScrollTriggers here, so nothing can fight the journey, and every reveal reverses exactly.
 */

const OUT = "power3.out";
const IN = "power2.in";

/** P range in which each scene's layer is on stage. */
const WINDOWS: Array<[number, number]> = [
  [-1, 0.9],
  [0.8, 1.97],
  [1.9, 2.95],
  [2.85, 3.97],
  [3.95, 99],
];

export function buildChoreography(root: HTMLElement, opts: { intro: boolean }) {
  const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
  const splits: SplitText[] = [];
  const tls: gsap.core.Timeline[] = [];
  const sel = (el: Element, q: string) => Array.from(el.querySelectorAll<HTMLElement>(q));

  /* ---------- Scene 01: the headline is already on stage; scroll pulls it apart. */
  const hero = scenes[0];
  const title = hero.querySelector<HTMLElement>("[data-hero-title]")!;
  const lines = sel(title, ".hero-title__line");
  const heroSplit = SplitText.create(title, { type: "chars", charsClass: "char" });
  splits.push(heroSplit);
  const heroFade = sel(hero, "[data-fade]");

  const intro = gsap.timeline({ defaults: { ease: OUT } });
  intro.from(heroSplit.chars, { yPercent: 115, rotate: 4, duration: 1.05, stagger: 0.018 }, 0.05);
  intro.from(heroFade, { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.45);
  if (!opts.intro) intro.progress(1);

  const h = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  // The lines drift apart and the type gains weight, as if the page were leaning toward you.
  h.fromTo(lines[0], { xPercent: 0, fontWeight: 340 }, { xPercent: -6, fontWeight: 520, duration: 0.7 }, 0);
  h.fromTo(lines[1], { xPercent: 0, fontWeight: 340 }, { xPercent: 4, fontWeight: 480, duration: 0.7 }, 0);
  h.fromTo(lines[2], { xPercent: 0, fontWeight: 340 }, { xPercent: 10, fontWeight: 560, duration: 0.7 }, 0);
  h.fromTo(heroFade, { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: 0.25, stagger: 0.04, ease: IN, immediateRender: false }, 0.35);
  h.fromTo(lines, { yPercent: 0, autoAlpha: 1 }, { yPercent: -120, autoAlpha: 0, duration: 0.22, stagger: 0.04, ease: IN, immediateRender: false }, 0.62);
  h.set({}, {}, 0.9);
  tls.push(h);

  /* ---------- Scenes 02–05: mask-reveal the headline, then the scene's own beats. */
  const sceneIn = (el: HTMLElement, at: number, outAt?: number) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    const head = el.querySelector<HTMLElement>("[data-split]");
    const fades = sel(el, "[data-fade]");
    if (head) {
      const sp = SplitText.create(head, { type: "words,lines", mask: "lines", linesClass: "split-line" });
      splits.push(sp);
      tl.fromTo(sp.words, { yPercent: 110 }, { yPercent: 0, duration: 0.16, stagger: 0.018, ease: OUT }, at);
      if (outAt !== undefined) tl.to(sp.words, { yPercent: -110, duration: 0.1, stagger: 0.008, ease: IN }, outAt);
    }
    tl.fromTo(fades, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.12, stagger: 0.03, ease: OUT }, at + 0.06);
    if (outAt !== undefined) tl.to(fades, { y: -16, autoAlpha: 0, duration: 0.08, ease: IN }, outAt);
    return tl;
  };

  // 02: each preview arrives just as its book lands beside it.
  const d = sceneIn(scenes[1], 0.86, 1.82);
  // One read at a time: each arrives with its book and steps aside when the next book lands.
  const reads = sel(scenes[1], "[data-preview]");
  reads.forEach((card, f) => {
    const [, landed] = featuredWindow(f);
    const inAt = landed - 0.12;
    const img = card.querySelector(".read__thumb");
    const parts = card.querySelectorAll(".read__kicker, .read__row, .read__title, .read__quote, .read__excerpt, .read__foot");
    d.fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02, ease: "none" }, inAt);
    if (img) d.fromTo(img, { clipPath: "inset(0 100% 0 0)", scale: 1.15 }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: 0.14, ease: OUT }, inAt);
    d.fromTo(parts, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.1, stagger: 0.018, ease: OUT }, inAt + 0.02);
    const outAt = f < reads.length - 1 ? featuredWindow(f + 1)[1] - 0.15 : 1.82;
    d.to(card, { y: -18, autoAlpha: 0, duration: 0.05, ease: IN }, outAt);
  });
  d.set({}, {}, 1.97);
  tls.push(d);

  // 03: the list of Rooms rises in; which one is lit is decided by the camera (see drive()).
  const r = sceneIn(scenes[2], 1.98, 2.78);
  const rooms = sel(scenes[2], "[data-room]");
  r.fromTo(rooms, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.12, stagger: 0.02, ease: OUT }, 2.04);
  r.to(rooms, { y: -20, autoAlpha: 0, duration: 0.08, stagger: 0.01, ease: IN }, 2.8);
  // The gallery: each Room's three photos arrive with an entrance of their own as the visitor
  // reaches that Room (ROOMS_START + i·ROOM_STEP), and scatter as the next Room comes in.
  const sets = sel(scenes[2], "[data-gallery-set]");
  const ENTRANCES: Array<{ from: gsap.TweenVars; to?: gsap.TweenVars }> = [
    // Technology: sliced in like blinds, with a skew that straightens.
    { from: { clipPath: "inset(0 100% 0 0)", skewX: -12, xPercent: -18 }, to: { clipPath: "inset(0 0% 0 0)", skewX: 0, xPercent: 0 } },
    // Travel: postcards dropped onto the table, landing at an angle.
    { from: { yPercent: -140, rotate: (k: number) => [-24, 18, -10][k], autoAlpha: 0 }, to: { yPercent: 0, rotate: (k: number) => [-4, 5, -2][k], autoAlpha: 1 } },
    // Creativity: spun up out of a blur.
    { from: { scale: 0.2, rotate: -90, filter: "blur(18px)", autoAlpha: 0 }, to: { scale: 1, rotate: 0, filter: "blur(0px)", autoAlpha: 1 } },
    // Lifestyle: circular reveals rising like polaroids.
    { from: { clipPath: "circle(0% at 50% 100%)", yPercent: 30 }, to: { clipPath: "circle(80% at 50% 50%)", yPercent: 0 } },
    // Fiction: unfolding like pages, top edge first.
    { from: { rotateX: -95, transformOrigin: "50% 0%", autoAlpha: 0 }, to: { rotateX: 0, autoAlpha: 1 } },
  ];
  sets.forEach((set, i) => {
    const shots = sel(set, "[data-shot]");
    const tag = set.querySelector("[data-shot-tag]");
    const arrive = ROOMS_START + i * ROOM_STEP;
    const e = ENTRANCES[i % ENTRANCES.length];
    r.fromTo(set, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005, ease: "none" }, arrive - 0.06);
    r.fromTo(shots, { ...e.from }, { ...e.to, duration: 0.05, stagger: 0.012, ease: i === 1 ? "back.out(1.4)" : "expo.out" }, arrive - 0.06);
    // While a Room is on stage its photos drift apart a touch, so it never feels frozen.
    r.fromTo(shots, { y: 0 }, { y: (k: number) => [-24, 18, -12][k], duration: ROOM_STEP, ease: "none" }, arrive - 0.01);
    if (tag) r.fromTo(tag, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.03, ease: OUT }, arrive - 0.02);
    // The Room's little objects drop onto the photos' top edges and bounce to rest.
    const icons = sel(set, "[data-icon]");
    r.fromTo(icons, { y: -140, autoAlpha: 0, scale: 0.5 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.05, stagger: 0.014, ease: "bounce.out" }, arrive - 0.03);
    // Travel: the hiker sets off along the top of the photo while the Room is on stage.
    const walker = set.querySelector("[data-walker]");
    if (walker) r.fromTo(walker, { left: "8%" }, { left: "42%", duration: ROOM_STEP - 0.03, ease: "none" }, arrive - 0.01);
    // Leave: scatter outward (each photo its own way) as the next Room arrives.
    const leave = i < sets.length - 1 ? arrive + ROOM_STEP - 0.065 : 2.79;
    r.to(shots, { xPercent: (k: number) => [-60, 70, 40][k], yPercent: (k: number) => [-40, -30, 60][k], rotate: (k: number) => [-14, 12, 8][k], scale: 0.7, autoAlpha: 0, duration: 0.04, stagger: 0.006, ease: "power3.in" }, leave);
    if (tag) r.to(tag, { autoAlpha: 0, duration: 0.02 }, leave);
    r.to(icons, { y: -90, rotate: 25, autoAlpha: 0, duration: 0.03, stagger: 0.005, ease: "power2.in" }, leave);
  });

  r.set({}, {}, 2.95);
  tls.push(r);

  // 04: the steps follow the notebook.
  const w = sceneIn(scenes[3], 2.92, 3.82);
  const steps = sel(scenes[3], "[data-step]");
  w.fromTo(steps, { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.1, stagger: 0.03, ease: OUT }, 3.0);
  w.to(steps, { autoAlpha: 0, duration: 0.08, ease: IN }, 3.82);
  w.set({}, {}, 3.97);
  tls.push(w);

  // 05: the final headline is set larger, word by word, as the shelf returns.
  const f = sceneIn(scenes[4], 4.12);
  f.set({}, {}, 4.6);
  tls.push(f);

  const status = scenes[3].querySelector<HTMLElement>("[data-status]");
  const chip = scenes[3].querySelector<HTMLElement>(".draft-chip");
  let lastRoom = -1;
  let lastStep = -1;
  let lastLive = "";

  function drive(p: number) {
    tls.forEach((tl) => tl.seek(Math.min(tl.duration(), Math.max(0, p)), false));

    const live = WINDOWS.map(([a, b]) => p > a && p < b);
    const key = live.join();
    if (key !== lastLive) {
      lastLive = key;
      scenes.forEach((s, i) => {
        s.classList.toggle("is-live", live[i]);
        s.toggleAttribute("inert", !live[i]);
      });
    }

    const room = span(p, 1.9, 2.9) > 0 ? activeRoom(p, ROOMS.length) : -1;
    if (room !== lastRoom) {
      lastRoom = room;
      rooms.forEach((el, i) => el.classList.toggle("is-active", i === room));
    }

    const step = p > 2.9 ? writeStep(p) : -1;
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach((el, i) => {
        el.classList.toggle("is-active", i === step);
        el.classList.toggle("is-done", i < step);
      });
      if (status) status.textContent = step === 2 ? "Published · now on the shelf" : step === 1 ? "Draft · writing…" : "Draft · saved just now";
      chip?.classList.toggle("is-published", step === 2);
    }
  }

  return {
    drive,
    revert() {
      intro.kill();
      tls.forEach((tl) => tl.kill());
      splits.forEach((s) => s.revert());
      scenes.forEach((s) => {
        s.classList.remove("is-live");
        s.removeAttribute("inert");
      });
      gsap.set([...rooms, ...steps], { clearProps: "all" });
      gsap.set(sel(scenes[2], "[data-gallery-set], [data-shot], [data-shot-tag], [data-icon]"), { clearProps: "all" });
      rooms.forEach((el) => el.classList.remove("is-active"));
      steps.forEach((el) => el.classList.remove("is-active", "is-done"));
    },
  };
}
