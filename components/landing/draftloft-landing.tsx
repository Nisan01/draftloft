"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { SiteHeader } from "../site/header";
import { SiteFooter } from "../site/footer";
import { supportsWebGL } from "./gl/util";
import { DiscoverScene, FinalScene, HeroScene, RoomsScene, WriteScene } from "./cinematic/scenes";
import { buildChoreography } from "./cinematic/choreography";
import { UNIT_VH, UNIT_VH_NARROW } from "./cinematic/journey";
import type { World } from "./cinematic/world";
import "./landing.css";
import "./cinematic/cinematic.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Bookshelf → Stories → Rooms → Notebook → Published story → Bookshelf.
 *
 * One sticky viewport holds a WebGL loft and five typographic layers. A single ScrollTrigger
 * turns scroll into the journey value P (0–5); the world and the typography both read only P.
 * Lenis smooths the wheel and feeds ScrollTrigger, so there is exactly one scroll system.
 *
 * Reduced motion, `?motion=calm`, or no WebGL: the same five scenes render as a plain page.
 */
export function DraftloftLanding() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const journey = root?.querySelector<HTMLElement>("[data-journey]");
      const canvas = root?.querySelector<HTMLCanvasElement>("[data-gl]");
      if (!root || !journey || !canvas) return;

      const navTrigger = ScrollTrigger.create({
        start: 40,
        // past the very bottom, so the header stays solid over the footer instead of turning see-through at the end
        end: () => ScrollTrigger.maxScroll(window) + 100,
        onToggle: (self) => headerRef.current?.classList.toggle("is-scrolled", self.isActive),
      });

      // The logos (header and footer) and "Back to top" glide home instead of reloading the page.
      const onClick = (e: MouseEvent) => {
        const el = (e.target as HTMLElement).closest(".nav__brand, .foot__brand, [data-to-top]");
        if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
        else window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      };
      root.addEventListener("click", onClick);

      const calm = new URLSearchParams(window.location.search).get("motion") === "calm";
      const gl = supportsWebGL();
      const mm = gsap.matchMedia();

      mm.add(
        { any: "(min-width: 0px)", narrow: "(max-width: 819px)", reduce: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { narrow, reduce } = context.conditions as { narrow: boolean; reduce: boolean };
          // Reduced motion keeps the scroll-linked journey (it moves only as you scroll and reverses
          // exactly) but drops the autoplaying intro, smooth-scroll inertia and ambient drift.
          if (calm || !gl) {
            root.classList.add("is-still");
            return () => root.classList.remove("is-still");
          }

          const units = narrow ? UNIT_VH_NARROW : UNIT_VH;
          const total = units.reduce((a, b) => a + b, 0);
          root.classList.add("is-cine");
          journey.style.setProperty("--units", String(total));

          let dead = false;
          let world: World | null = null;
          let p = 0;
          const coarse = window.matchMedia("(pointer: coarse)").matches;

          // Smooth wheel scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share a clock.
          const lenis = reduce ? null : new Lenis({ autoRaf: false, lerp: 0.11 });
          const onTick = (t: number) => lenis?.raf(t * 1000);
          lenis?.on("scroll", ScrollTrigger.update);
          lenisRef.current = lenis;
          if (lenis) {
            gsap.ticker.add(onTick);
            gsap.ticker.lagSmoothing(0);
          }

          // The menu sheet locks the page; Lenis has to let go while it is open.
          const header = headerRef.current;
          const menuWatch = new MutationObserver(() => (header?.classList.contains("is-open") ? lenis?.stop() : lenis?.start()));
          if (header) menuWatch.observe(header, { attributes: true, attributeFilter: ["class"] });

          const choreo = buildChoreography(root, { intro: !reduce });

          /** Scroll progress through the journey → P, unit by unit. */
          const toP = (progress: number) => {
            let u = progress * total;
            for (let k = 0; k < units.length; k++) {
              if (u <= units[k]) return k + u / units[k];
              u -= units[k];
            }
            return units.length;
          };
          // Scroll sets a target; a per-frame ease follows it. Wheel notches and touch flicks arrive
          // as jumps, so the camera and type glide to them instead of snapping. Frame-rate independent.
          let targetP = 0;
          let drawn = -1;
          const apply = (progress: number) => {
            targetP = toP(progress);
          };
          const follow = (_t: number, dtMs: number) => {
            const k = 1 - Math.exp(-(Math.min(dtMs, 50) / 1000) * (reduce ? 9 : 7));
            p += (targetP - p) * k;
            if (Math.abs(targetP - p) < 1e-4) p = targetP;
            if (p === drawn) return;
            drawn = p;
            choreo.drive(p);
            world?.setProgress(p);
            // The loft steps aside while the Rooms trail (pure page, no 3D) has the stage.
            const glFade = 1 - Math.min(1, Math.max(0, (p - 2.0) / 0.12)) * (1 - Math.min(1, Math.max(0, (p - 2.82) / 0.12)));
            canvas.style.opacity = root.classList.contains("has-world") ? String(glFade) : "";
          };
          gsap.ticker.add(follow);

          const trigger = ScrollTrigger.create({
            trigger: journey,
            start: "top top",
            end: "bottom bottom",
            invalidateOnRefresh: true,
            onUpdate: (self) => apply(self.progress),
            onRefresh: (self) => {
              world?.resize();
              apply(self.progress);
            },
          });
          apply(trigger.progress);
          p = targetP;
          choreo.drive(p);

          // Three.js is ~600KB: it arrives after first paint, once the fonts its covers use are in.
          Promise.all([import("./cinematic/world"), document.fonts?.ready]).then(([{ createWorld }]) => {
            if (dead) return;
            world = createWorld(canvas, { narrow, lowPower: coarse || narrow, still: reduce });
            world.setProgress(p);
            root.classList.add("has-world");
          });

          const onPointer = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
          };
          if (!coarse) window.addEventListener("pointermove", onPointer, { passive: true });

          requestAnimationFrame(() => !dead && ScrollTrigger.refresh());

          return () => {
            dead = true;
            window.removeEventListener("pointermove", onPointer);
            menuWatch.disconnect();
            trigger.kill();
            choreo.revert();
            world?.dispose();
            world = null;
            gsap.ticker.remove(onTick);
            gsap.ticker.remove(follow);
            lenis?.destroy();
            lenisRef.current = null;
            journey.style.removeProperty("--units");
            canvas.style.opacity = "";
            root.classList.remove("is-cine", "has-world");
          };
        },
      );

      return () => {
        root.removeEventListener("click", onClick);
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
        <div className="journey" data-journey>
          <div className="journey__viewport">
            <canvas className="journey__gl" data-gl aria-hidden="true" />
            <HeroScene />
            <DiscoverScene />
            <RoomsScene />
            <WriteScene />
            <FinalScene />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
