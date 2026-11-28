"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteHeader } from "../site/header";
import { SiteFooter } from "../site/footer";
import { Story } from "./story";
import { SelectedWork, SPREADS } from "./selected-work";
import { Works } from "./works";
import { buildBookGLTimeline, buildBookTimeline, buildCalm, buildStoryTimeline, buildWorks } from "./motion";
import { buildStencil } from "./hero-stencil";
import { supportsWebGL } from "./gl/util";
import type { BookScene } from "./gl/book-scene";
import "./landing.css";
import "./scenes.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * One page, one narrative. This component is the only place ScrollTriggers are
 * created. It chooses a motion tier per viewport, builds the scenes in document
 * order (so pin spacers stack correctly) and tears them all down together.
 *
 * The book's WebGL is an enhancement: Three.js loads on demand and, without
 * WebGL, the CSS book takes over.
 */
export function DraftloftLanding() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const story = root.querySelector<HTMLElement>("[data-story]");
      const book = root.querySelector<HTMLElement>("[data-book-section]");
      const works = root.querySelector<HTMLElement>("#works");
      if (!story || !book || !works) return;

      const gl = supportsWebGL();
      const mm = gsap.matchMedia();

      // The bar is transparent over the paper, a quiet solid once the page moves.
      const navTrigger = ScrollTrigger.create({
        start: 40,
        end: "max",
        onToggle: (self) => headerRef.current?.classList.toggle("is-scrolled", self.isActive),
      });

      /** Sections 01 + 02. The stencil is measured from the live headline, so call this once fonts are in. */
      function mountStory(still: boolean) {
        const svg = story!.querySelector<SVGSVGElement>("[data-hero-stencil]");
        const h1 = story!.querySelector<HTMLElement>(".hero-title");
        if (!svg || !h1) return () => {};
        story!.classList.add("has-stencil");
        const stencil = buildStencil(svg, story!, h1);
        if (!stencil) {
          story!.classList.remove("has-stencil");
          return () => {};
        }
        const stopTl = buildStoryTimeline(story!, stencil, { intro: !still });
        return () => {
          stopTl();
          story!.classList.remove("has-stencil");
          svg.replaceChildren();
        };
      }

      /** The notebook: WebGL leaves, with the live spread mirrored into an accessible caption. */
      function mountBook() {
        const host = book!.querySelector<HTMLElement>("[data-book-gl]");
        const canvas = host?.querySelector("canvas");
        const now = book!.querySelector<HTMLElement>("[data-book-now]");
        const link = book!.querySelector<HTMLAnchorElement>("[data-book-current]");
        const counter = book!.querySelector<HTMLElement>("[data-counter]");
        if (!host || !canvas) return () => {};

        let scene: BookScene | null = null;
        let pending: Parameters<BookScene["render"]>[0] | null = null;
        let dead = false;
        book!.classList.add("has-gl");

        const LEAVES = 4;
        const stopTl = buildBookGLTimeline(
          book!,
          {
            leaves: LEAVES,
            render: (s) => {
              pending = s;
              scene?.render(s);
            },
          },
          (i) => {
            if (counter) counter.textContent = `${String(i).padStart(2, "0")} / 0${LEAVES - 1}`;
            const spread = i > 0 ? SPREADS[i - 1] : null;
            if (now) now.textContent = spread ? spread.title : "Scroll to turn the page";
            if (link) {
              link.hidden = !spread;
              if (spread) {
                link.href = spread.href;
                link.setAttribute("aria-label", `Read: ${spread.title}`);
              }
            }
          },
        );

        Promise.all([import("./gl/book-scene"), document.fonts?.ready]).then(([{ createBookScene }]) => {
          if (dead) return;
          scene = createBookScene(canvas, SPREADS);
          if (pending) scene.render(pending);
        });

        const onRefresh = () => scene?.resize();
        ScrollTrigger.addEventListener("refresh", onRefresh);

        return () => {
          dead = true;
          stopTl();
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          scene?.dispose();
          book!.classList.remove("has-gl");
        };
      }

      /**
       * Motion is decided here, not in CSS media queries. The scroll-driven scenes run for every
       * visitor (they only move while the visitor scrolls, and reverse exactly). With the OS set
       * to reduce motion, the autoplaying entrance is skipped. `?motion=calm` shows the
       * fade-only version.
       */
      const calm = new URLSearchParams(window.location.search).get("motion") === "calm";
      let fontsIn = false;
      const fontsReady = (document.fonts?.ready ?? Promise.resolve()).then(() => {
        fontsIn = true;
      });

      mm.add(
        { desktop: "(min-width: 900px)", reduce: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { reduce } = context.conditions as { desktop: boolean; reduce: boolean };
          const full = !calm;
          root.classList.add("is-measuring");
          root.classList.toggle("is-motion", full);
          root.classList.toggle("is-calm", !full);

          let stop: Array<() => void> = [];
          let dead = false;
          let lastW = window.innerWidth;
          let lastH = window.innerHeight;
          let timer = 0;
          // Phones resize the viewport as the URL bar shows and hides; only width counts there.
          const touch = window.matchMedia("(pointer: coarse)").matches;

          // Every ScrollTrigger is created top-to-bottom in one pass, after the fonts land
          // (the hero stencil is measured from real glyphs), so pins and spacers stack in page order.
          // context.add() records whatever GSAP creates inside it, so mm.revert() cleans up late builds too.
          const build = () =>
            context.add(() => {
              stop.forEach((fn) => fn());
              stop = [];
              // Freeze CSS transitions while measuring: with the OS set to reduce motion, the app's
              // global 0.01ms transitions make layout lag a frame behind the class change, and the
              // stencil would be cut from where the headline *was*.
              root.classList.add("is-measuring");
              void root.offsetHeight;
              if (full) {
                stop.push(mountStory(reduce));
                stop.push(gl ? mountBook() : buildBookTimeline(book));
                stop.push(buildWorks(works));
              } else {
                stop.push(buildCalm(root));
              }
              lastW = window.innerWidth;
              lastH = window.innerHeight;
              ScrollTrigger.refresh();
              root.classList.remove("is-measuring");
              // Measure once more after the browser has laid out the new pin spacers.
              requestAnimationFrame(() => !dead && ScrollTrigger.refresh());
            });

          if (fontsIn) build();
          else fontsReady.then(() => !dead && build());

          // Any change to the stage moves the live headline (it is centred vertically), so the
          // stencil drawn from it must be rebuilt, or the cut-out drifts onto the paragraph.
          const onResize = () => {
            clearTimeout(timer);
            timer = window.setTimeout(() => {
              const dw = Math.abs(window.innerWidth - lastW);
              const dh = touch ? 0 : Math.abs(window.innerHeight - lastH);
              if (dead || (dw < 3 && dh < 3)) return;
              window.scrollTo(0, 0);
              build();
            }, 250);
          };
          window.addEventListener("resize", onResize);

          return () => {
            dead = true;
            clearTimeout(timer);
            window.removeEventListener("resize", onResize);
            stop.forEach((fn) => fn());
            root.classList.remove("is-motion", "is-calm", "is-measuring");
          };
        },
      );

      return () => {
        navTrigger.kill();
        mm.revert();
      };
    },
    { scope: rootRef },
  );

  return (
    <div className="landing" ref={rootRef}>
      <SiteHeader headerRef={headerRef} />
      <main>
        <Story />
        <SelectedWork />
        <Works />
      </main>
      <SiteFooter />
    </div>
  );
}
