"use client";

import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import {  useEffect } from "react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";


gsap.registerPlugin(ScrollTrigger,ScrollSmoother);

type Category = {
  name: string;
  deck: string;
  image: string;
  count: string;
};

const categories: Category[] = [
  {
    name: "Travel",
    deck: "Field notes, routes, city journals, mountain essays.",
    image: "https://picsum.photos/seed/draftloft-alpine-journal/900/1100",
    count: "128 posts",
  },
  {
    name: "IT",
    deck: "Engineering notes, systems thinking, tools, tutorials.",
    image: "https://picsum.photos/seed/draftloft-code-desk/900/1100",
    count: "94 posts",
  },
  {
    name: "Stories",
    deck: "Personal essays, fiction fragments, memoir, interviews.",
    image: "https://picsum.photos/seed/draftloft-window-story/900/1100",
    count: "211 posts",
  },
  {
    name: "Culture",
    deck: "Criticism, internet behavior, media, modern living.",
    image: "https://picsum.photos/seed/draftloft-culture-print/900/1100",
    count: "76 posts",
  },
];

const process = [
  ["01", "Choose a room", "Travel, IT, stories, food, design, or any topic your audience follows."],
  ["02", "Write with focus", "A clean editor keeps metadata, tags, cover media, and SEO close but not loud."],
  ["03", "Publish free", "Readers get a fast, ad-free page with reactions, highlights, comments, and palettes."],
  ["04", "Grow carefully", "Follows, bookmarks, notifications, and analytics build a real publishing loop."],
];

const articleCards = [
  ["Travel", "The quiet economics of walking through a mountain town", "https://picsum.photos/seed/draftloft-hiker/740/880"],
  ["IT", "What small teams forget when they design internal tools", "https://picsum.photos/seed/draftloft-terminal/740/880"],
  ["Stories", "A room with blue curtains and a radio that would not stop", "https://picsum.photos/seed/draftloft-novel/740/880"],
];

const kickerClass = "text-[0.72rem] font-black uppercase tracking-[0.18em]";
const primaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-[8px] bg-[#52662f] px-5 font-bold text-[#f8f4e8] shadow-[0_14px_30px_rgba(31,42,26,0.2)] transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]";
const darkButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-[8px] border border-[#f8f4e8]/30 bg-[#f8f4e8]/10 px-[18px] font-bold text-[#f8f4e8] transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-[#d7ea87]/70 hover:bg-[#d7ea87]/10 active:translate-y-0 active:scale-[0.99]";
const lightButtonClass =
  "inline-flex min-h-11 w-fit items-center justify-center rounded-[8px] bg-white px-5 font-bold text-slate-900 shadow-[0_18px_42px_rgba(255,255,255,0.16)] transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]";
const categoryCardClass =
  "group relative flex min-h-[360px] origin-center overflow-hidden rounded-[8px] border border-[#111916]/10 p-5 text-[#f8f4e8] shadow-[0_28px_70px_rgba(38,31,20,0.16)] transition-transform duration-500 ease-out hover:-translate-y-1 md:min-h-[420px]";
const processCardBaseClass =
  "relative mb-4 w-full rounded-[18px] border border-[#f8f4e8]/20 bg-[#f8f4e8] p-[1.4rem] text-[#111916] shadow-[0_30px_90px_rgba(0,0,0,0.36)] transition-transform duration-500 ease-out hover:-translate-y-1 md:absolute md:mb-0 md:w-[min(100%,360px)]";
const processPositions = ["md:left-[2%] md:top-[4%]", "md:right-[11%] md:top-[16%]", "md:left-[21%] md:top-[49%]", "md:right-[2%] md:bottom-[2%]"];

export function DraftloftLanding() {


  const wrapperRef=useRef(null);
  const wrapper_contentRef=useRef(null);




useGSAP (()=>{

  ScrollSmoother.create({
	smooth: 1.5, // how long (in seconds) it takes to "catch up" to the native scroll position
	effects: true, // looks for data-speed and data-lag attributes on elements
	smoothTouch: 0.1, // much shorter smoothing time on touch devices (default is NO smoothing on touch devices),
  wrapper: wrapperRef.current,
  content: wrapper_contentRef.current,
});

}, [])


  return (
    <div className="content-wrapper" ref={wrapperRef}>
    <main className="overflow-hidden bg-[#f7f4ea] text-[#111916]" ref={wrapper_contentRef}>
      <section className="relative min-h-[100dvh] overflow-hidden bg-[#0b1716] text-[#f8f4e8]">
        <div className="absolute inset-0 scale-[1.01]">
          <Image
            alt="Mountain landscape representing long-form travel publishing"
            className="object-cover opacity-72"
            fill
            priority
            sizes="100vw"
            src="https://picsum.photos/seed/draftloft-mountain-editorial/1800/1200"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,22,21,0.94),rgba(8,22,21,0.55)_42%,rgba(8,22,21,0.18)),linear-gradient(180deg,rgba(8,22,21,0.06),rgba(8,22,21,0.92))]" />
        <div
          className="pointer-events-none absolute inset-0 bg-[repeating-radial-gradient(circle_at_17%_23%,rgba(255,255,255,0.05)_0_1px,transparent_1px_4px),repeating-linear-gradient(90deg,rgba(255,255,255,0.018)_0_1px,transparent_1px_13px)] opacity-70"
          aria-hidden="true"
        />
        <div className="absolute right-[9%] top-[17%] hidden h-28 w-28 rotate-6 rounded-[8px] border border-[#dcebb1]/40 md:block" />

        <div className="relative mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-between px-6 py-10 md:px-10 md:py-14">
          <div className="grid gap-10 md:grid-cols-[70px_1fr]">
            <aside className="hidden pt-28 md:block">
              <div className="rotate-180 text-[0.68rem] font-black tracking-[0.32em] text-[#f8f4e8]/60 [writing-mode:vertical-rl]">READ WRITE POST</div>
            </aside>

            <div className="max-w-5xl pt-20 md:pt-28">
              <p className={`${kickerClass} text-[#d7ea87]`}>A free publishing house for every category</p>
              <h1 className="mt-5 max-w-5xl text-[3.5rem] font-black leading-[0.9] tracking-[-0.065em] md:text-[6.4rem] lg:text-[8.1rem]">
                Write the world into rooms.
              </h1>
              <div className="mt-8 grid max-w-4xl gap-6 md:grid-cols-[1fr_0.72fr]">
                <p className="text-lg leading-8 text-[#d8dfd0]">
                  Draftloft lets people publish travel guides, IT notes, personal stories,
                  essays, tutorials, criticism, and journals in one clean, high-value platform.
                </p>
                <div className="flex flex-wrap content-start gap-3">
                  <Link className={primaryButtonClass} href="/signup">
                    Start writing
                  </Link>
                  <Link className={darkButtonClass} href="/feed">
                    Explore categories
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 pb-5 md:grid-cols-4">
            {["Travel", "IT", "Stories", "Culture"].map((item) => (
              <div className="rounded-[8px] border border-[#f8f4e8]/20 bg-[#f8f4e8]/10 p-4 text-[0.88rem] font-black text-[#f8f4e8]" key={item}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f7f4ea] px-6 py-24 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[0.72fr_1.28fr]">
            <div>
              <p className={`${kickerClass} text-[#5c6c36]`}>Categories</p>
              <h2 className="mt-4 text-5xl font-black leading-[0.94] tracking-[-0.055em] md:text-7xl">
                Post in more than one voice.
              </h2>
              <p className="mt-7 max-w-md text-lg leading-8 text-[#5b6256]">
                A travel story should not feel like an engineering note. Draftloft gives each
                category enough visual space to become a destination.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((category, index) => (
                <article className={`${categoryCardClass} ${index % 2 === 1 ? "md:mt-16" : ""}`} key={category.name}>
                  <div className="absolute inset-0 scale-[1.04] transition-transform duration-700 ease-out group-hover:scale-[1.08]">
                    <Image alt={`${category.name} category cover`} className="object-cover" fill sizes="(max-width: 768px) 100vw, 33vw" src={category.image} />
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,17,0.04),rgba(7,18,17,0.78))]" />
                  <div className="relative mt-auto">
                    <p className="text-[0.72rem] font-black uppercase tracking-[0.16em] text-[#d7ea87]">{category.count}</p>
                    <h3 className="mt-2 text-[2.8rem] font-black leading-[0.9] tracking-[-0.06em]">{category.name}</h3>
                    <span className="mt-3 block max-w-72 leading-[1.55] text-[#f8f4e8]/80">{category.deck}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#fbfaf5] px-6 py-24 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[28px] border border-[#e4ddcc] bg-white px-6 py-10 shadow-[0_32px_90px_rgba(28,25,18,0.08)] md:px-12">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className={`${kickerClass} text-[#5c6c36]`}>Reader experience</p>
                <h2 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.045em] md:text-6xl">
                  Clean article pages that make people stay.
                </h2>
                <p className="mt-6 text-lg leading-8 text-[#5b6256]">
                  Inspired by editorial blog layouts: generous margins, image-led headers,
                  readable width, useful metadata, and zero visual noise around the text.
                </p>
              </div>
              <article className="rounded-[22px] border border-[#ebe4d5] bg-[#fffdf7] p-6 text-[#111916] shadow-[0_24px_80px_rgba(38,31,20,0.08)] md:p-12">
                <div className="mb-8 flex items-center justify-between text-xs font-bold uppercase text-[#71805c]">
                  <span>Travel guide</span>
                  <span>Aug 24</span>
                </div>
                <h3 className="max-w-2xl text-[clamp(2rem,4vw,4.4rem)] font-black leading-[0.96] tracking-[-0.06em]">
                  The quiet guide to walking a city before it wakes up
                </h3>
                <div className="relative mt-6 aspect-[16/7] overflow-hidden rounded-[18px]">
                  <Image alt="City and sky article cover" className="object-cover" fill sizes="(max-width: 1024px) 100vw, 55vw" src="https://picsum.photos/seed/draftloft-city-guide/1200/620" />
                </div>
                <p className="mt-6 max-w-3xl text-[1.05rem] leading-[1.8] text-[#5b6256]">
                  The best travel writing starts with attention. Draftloft gives every piece
                  a quiet frame, a clear title, and a place for the reader to return.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0b0d0c] px-6 py-24 text-[#f5f2e8] md:px-10">
        <div
          className="absolute inset-0 bg-[repeating-linear-gradient(108deg,rgba(248,244,232,0.08)_0_1px,transparent_1px_24px),radial-gradient(circle_at_20%_15%,rgba(183,207,98,0.18),transparent_30%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl">
          <div>
            <p className={`${kickerClass} text-[#d7ea87]`}>How it works</p>
            <h2 className="mt-4 max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.055em] md:text-7xl">
              From idea to post without losing the original spark.
            </h2>
          </div>
          <div className="relative mt-14 min-h-[720px] md:min-h-[640px]">
            {process.map(([number, title, body], index) => (
              <article className={`${processCardBaseClass} ${processPositions[index]}`} key={title}>
                <span className="text-[0.72rem] font-black tracking-[0.18em] text-[#687343]">{number}</span>
                <h3 className="mt-5 text-[1.65rem] font-black leading-[0.98] tracking-[-0.04em]">{title}</h3>
                <p className="mt-4 leading-[1.65] text-[#566052]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f7f4ea] px-6 py-24 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 md:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className={`${kickerClass} text-[#5c6c36]`}>Latest rooms</p>
              <h2 className="mt-4 text-5xl font-black leading-[0.94] tracking-[-0.055em] md:text-7xl">
                A front page with range.
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {articleCards.map(([tag, title, image]) => (
                <article className="border-t border-[#d8d1c2] pt-4 transition-transform duration-500 ease-out hover:-translate-y-1" key={title}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[8px]">
                    <Image alt={`${tag} article cover`} className="object-cover transition duration-500 hover:scale-105" fill sizes="(max-width: 768px) 100vw, 25vw" src={image} />
                  </div>
                  <p className="mt-4 text-[0.72rem] font-black uppercase tracking-[0.18em] text-[#63713e]">{tag}</p>
                  <h3 className="mt-2 text-2xl font-black leading-[1.05] tracking-[-0.04em] text-[#111916]">{title}</h3>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#101815] px-6 py-20 text-[#f7f4ea] md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className={`${kickerClass} text-[#d7ea87]`}>Free for people</p>
            <h2 className="mt-4 max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.055em] md:text-7xl">
              Write, read, react, save, follow. No pricing wall.
            </h2>
          </div>
          <Link className={lightButtonClass} href="/signup">
            Join Draftloft
          </Link>
        </div>
      </section>
    </main>
    </div>
  );
}
