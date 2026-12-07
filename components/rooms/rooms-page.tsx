"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SiteHeader } from "@/components/site/header";
import { ROOMS, type Room } from "@/components/explore/content";
import { RoomBook } from "./room-book";
import "../landing/landing.css";
import "../explore/explore.css";
import "./rooms.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function RoomsPage({ counts }: { counts?: Partial<Record<Room, number>> } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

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
        gsap.from(".ex-intro > *", { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });
        gsap.set("[data-room]", { opacity: 0, y: 40 });
        ScrollTrigger.batch("[data-room]", {
          start: "top 92%",
          once: true,
          onEnter: (els) => {
            gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 });
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="landing explore rooms-page" ref={root}>
      <SiteHeader headerRef={headerRef} />
      <main>
        <section className="ex-sec ex-browse" aria-labelledby="rooms-title">
          <div className="ex-intro">
            <h1 id="rooms-title">Rooms</h1>
            <p>Each Room holds stories about one interest. Pick a book to open it.</p>
          </div>
          <div className="rbooks">
            {ROOMS.map((r) => (
              <RoomBook key={r.name} room={r.name} count={counts?.[r.name]} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
