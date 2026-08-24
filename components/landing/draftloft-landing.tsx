"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteHeader } from "../site/header";
import { SiteFooter } from "../site/footer";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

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
const categoryCardClass =
  "group relative flex min-h-[360px] origin-center overflow-hidden rounded-[8px] border border-[#111916]/10 p-5 text-[#f8f4e8] shadow-[0_28px_70px_rgba(38,31,20,0.16)] transition-transform duration-500 ease-out hover:-translate-y-1 md:min-h-[420px]";
const processCardBaseClass =
  "relative min-h-[260px] rounded-[18px] border border-[#f8f4e8]/20 bg-[#f8f4e8] p-[1.4rem] text-[#111916] shadow-[0_30px_90px_rgba(0,0,0,0.26)] transition-transform duration-500 ease-out hover:-translate-y-1";

export function DraftloftLanding() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const secondSecRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const fourthSecRef = useRef<HTMLElement>(null);
  const processCardsRef = useRef<HTMLDivElement>(null);
  const processCards = useRef<HTMLElement[]>([]);
  const fifthSecRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (
      !wrapperRef.current ||
      !contentRef.current ||
      !headerRef.current ||
      !secondSecRef.current ||
      !fourthSecRef.current ||
      !processCardsRef.current ||
      !fifthSecRef.current
    ) {
      return;
    }

    const smoother = ScrollSmoother.create({
      content: contentRef.current,
      effects: true,
      smooth: 1.5,
      smoothTouch: 0.1,
      wrapper: wrapperRef.current,
    });

    const section2Timeline = gsap.timeline({
      scrollTrigger: {
        trigger: secondSecRef.current,
        start: "top -20px",
        end: "top -120px",
        scrub: true,
      },
    });

    section2Timeline
      .set(headerRef.current, {
        backgroundColor: "#f7f4ea",
        borderBottomColor: "transparent",
        boxShadow: "none",
      })
      .to(headerRef.current, {
        y: -65,
        duration: 1,
        ease: "none",
      });

    const processTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: fourthSecRef.current,
        start: "top 82%",
        end: "top 2%",
        scrub: 2.35,
        invalidateOnRefresh: true,
      },
      defaults: {
        ease: "none",
      },
    });

    processCards.current.forEach((card, index) => {
      processTimeline.fromTo(
        card,
        {
          autoAlpha: 0,
          y: 46,
          scale: 0.88,
          rotation: [-7, 5.5, -4.5, 6][index] ?? 0,
          transformOrigin: "50% 70%",
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 1.08,
        },
        index * 0.76,
      );
    });

    ScrollTrigger.create({
      trigger: fifthSecRef.current,
      start: "top top",
      invalidateOnRefresh: true,
      onToggle: (self) => {
        if (self.isActive) {
          gsap.to(headerRef.current, {
            y: 0,
            backgroundColor: "rgba(255, 250, 242, 0.94)",
            borderBottomColor: "#d6c7b1",
            boxShadow: "0 8px 24px rgba(47,35,22,0.05)",
            duration: 0.4,
            overwrite: "auto",
          });
        } else if (self.direction === -1) {
          gsap.to(headerRef.current, {
            y: -64,
            duration: 0.3,
            overwrite: "auto",
          });
        }
      },
    });

    const latestCards = gsap.utils.toArray<HTMLElement>("[data-latest-card]", fifthSecRef.current);
    const latestImages = gsap.utils.toArray<HTMLElement>("[data-latest-image]", fifthSecRef.current);
    const latestMedia = gsap.utils.toArray<HTMLElement>("[data-latest-media]", fifthSecRef.current);
    const latestCopy = fifthSecRef.current.querySelectorAll("[data-latest-copy]");
    const latestMeta = fifthSecRef.current.querySelectorAll("[data-latest-meta]");
    const latestDistance = gsap.utils.clamp(58, 96, window.innerWidth * 0.07);
    const latestTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: fifthSecRef.current,
        start: "top 84%",
        end: "top 14%",
        scrub: 1.9,
        invalidateOnRefresh: true,
      },
      defaults: {
        ease: "none",
      },
    });

    latestTimeline
      .fromTo(latestCopy, { autoAlpha: 0, y: latestDistance * 0.45 }, { autoAlpha: 1, y: 0, stagger: 0.14, duration: 0.8 })
      .fromTo(
        latestCards,
        {
          autoAlpha: 0,
          y: latestDistance,
          x: (index) => [-72, 0, 72][index] ?? 0,
          rotation: (index) => [-5, 3.5, -4][index] ?? 0,
          scale: 0.9,
          transformOrigin: "50% 70%",
        },
        {
          autoAlpha: 1,
          y: 0,
          x: 0,
          rotation: 0,
          scale: 1,
          stagger: 0.34,
          duration: 1.4,
        },
        "cards",
      )
      .fromTo(
        latestMedia,
        { clipPath: "inset(12% 10% 12% 10%)" },
        { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.34, duration: 1.4 },
        "cards",
      )
      .fromTo(
        latestImages,
        {
          scale: 1.18,
          rotation: (index) => [3.5, -3, 2.5][index] ?? 0,
          transformOrigin: "50% 50%",
        },
        { scale: 1, rotation: 0, stagger: 0.34, duration: 1.4 },
        "cards",
      )
      .fromTo(latestMeta, { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, stagger: 0.18, duration: 0.8 }, ">-0.35");

    ScrollTrigger.refresh();

    return () => {
      smoother.kill();
    };
  }, []);

  return (
    <div>
      <SiteHeader headerRef={headerRef} />
      <div className="content-wrapper" ref={wrapperRef}>
        <main className="overflow-hidden bg-[#f7f4ea] text-[#111916]" ref={contentRef}>
          <section className="relative overflow-hidden border-b border-[#cbb99e] bg-[#efe3d2]">
            <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-stretch lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)]">
              <div className="flex flex-col justify-center px-6 py-16 md:px-10 md:py-24 lg:min-h-[calc(100dvh-4rem)] lg:translate-y-6 lg:py-0 lg:pr-20">
                <p className="text-[0.74rem] font-semibold uppercase tracking-[0.22em] text-[#9a5739]">
                  Independent publishing, kept quiet
                </p>
                <h1 className="mt-7 max-w-[700px] text-[3.35rem] font-normal leading-[1.04] text-[#15120e] [font-family:Georgia,serif] md:text-[5.6rem] lg:text-[6.35rem]">
                  Write where
                  <br />
                  reading still
                  <br />
                  matters.
                </h1>
                <p className="mt-8 max-w-[610px] text-[1.08rem] leading-8 text-[#5c5549] md:text-[1.22rem] md:leading-9">
                  Draftloft gives essays, field notes, guides, and stories a clean page, a real audience loop, and no unnecessary noise.
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-5">
                  <Link
                    className="inline-flex min-h-12 items-center justify-center rounded-[8px] bg-[#15120e] px-6 text-sm font-bold text-[#fbf7ef] shadow-[0_18px_42px_rgba(21,18,14,0.18)] transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
                    href="/signup"
                  >
                    Start writing
                  </Link>
                  <Link
                    className="inline-flex min-h-12 items-center justify-center border-b border-[#15120e] px-1 text-sm font-bold text-[#15120e] transition-colors duration-300 hover:text-[#9a5739]"
                    href="/feed"
                  >
                    Read the feed
                  </Link>
                </div>
              </div>

              <figure className="relative flex min-h-[520px] items-center px-6 py-12 md:px-10 lg:min-h-[calc(100dvh-4rem)] lg:py-0 lg:pl-4 lg:pr-0">
                <div className="relative w-full max-w-[460px] translate-y-3 lg:ml-auto lg:translate-y-6">
                  <div className="absolute -left-5 top-10 hidden h-[72%] w-px bg-[#9a5739]/45 lg:block" />
                  <div className="relative h-[360px] overflow-hidden rounded-[8px] border border-[#f7efe2] bg-[#241a15] shadow-[0_34px_90px_rgba(58,38,22,0.24)] md:h-[430px] lg:h-[min(58vh,500px)]">
                    <Image
                      alt="Writer desk with papers and a quiet editorial workspace"
                      className="object-cover object-center opacity-90"
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 500px"
                      src="https://picsum.photos/seed/draftloft-quiet-editorial-room/1000/1250"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,20,15,0.02),rgba(29,20,15,0.34))]" />
                  </div>
                  <figcaption className="mt-5 flex items-start justify-between gap-5 border-t border-[#cbb99e] pt-4 text-[#2a2119]">
                    <div>
                      <p className="text-[0.68rem] font-black uppercase tracking-[0.2em] text-[#9a5739]">Featured room</p>
                      <p className="mt-2 max-w-[15rem] text-[1.35rem] font-normal leading-[1.16] [font-family:Georgia,serif]">
                        Essays, guides, notes, stories.
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-[#6b5b49]">001</span>
                  </figcaption>
                </div>
              </figure>
            </div>
          </section>

          <section ref={secondSecRef} className="bg-[#f7f4ea] px-6 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-10 md:grid-cols-[0.72fr_1.28fr]">
                <div>
                  <p className={`${kickerClass} text-[#5c6c36]`}>Categories</p>
                  <h2 className="mt-4 text-5xl font-black leading-[0.94] tracking-[-0.055em] md:text-7xl">
                    Post in more than one voice.
                  </h2>
                  <p className="mt-7 max-w-md text-lg leading-8 text-[#5b6256]">
                    A travel story should not feel like an engineering note. Draftloft gives each category enough visual space to become a destination.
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
                      Inspired by editorial blog layouts: generous margins, image-led headers, readable width, useful metadata, and zero visual noise around the text.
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
                      The best travel writing starts with attention. Draftloft gives every piece a quiet frame, a clear title, and a place for the reader to return.
                    </p>
                  </article>
                </div>
              </div>
            </div>
          </section>

          <section
            ref={fourthSecRef}
            className="relative overflow-hidden bg-[#0b0d0c] px-6 py-24 text-[#f5f2e8] md:px-10"
          >
            <div
              className="absolute inset-0 bg-[repeating-linear-gradient(108deg,rgba(248,244,232,0.08)_0_1px,transparent_1px_24px),radial-gradient(circle_at_20%_15%,rgba(183,207,98,0.18),transparent_30%)]"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl">
              <div className="mb-10">
                <p className={`${kickerClass} text-[#d7ea87]`}>How it works</p>
                <h2 className="mt-4 max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.055em] md:text-7xl">
                  From idea to post without losing the original spark.
                </h2>
              </div>

              <div ref={processCardsRef} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {process.map(([number, title, body], index) => (
                  <article
                    ref={(el) => {
                      if (el) processCards.current[index] = el;
                    }}
                    className={processCardBaseClass}
                    key={title}
                  >
                    <span className="text-[0.72rem] font-black tracking-[0.18em] text-[#687343]">
                      {number}
                    </span>
                    <h3 className="mt-5 text-[1.65rem] font-black leading-[0.98] tracking-[-0.04em]">
                      {title}
                    </h3>
                    <p className="mt-4 leading-[1.65] text-[#566052]">{body}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section ref={fifthSecRef} className="relative overflow-hidden bg-[#f7f4ea] px-6 py-24 md:px-10 md:py-32">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#52662f]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-10 md:grid-cols-[0.72fr_1.28fr]">
                <div>
                  <p data-latest-copy className={`${kickerClass} text-[#5c6c36]`}>Latest rooms</p>
                  <h2 data-latest-copy className="mt-4 text-5xl font-black leading-[0.94] tracking-[-0.055em] md:text-7xl">
                    A front page with range.
                  </h2>
                  <p data-latest-copy className="mt-7 max-w-md text-lg leading-8 text-[#5b6256]">
                    Editorial cards enter like a curated shelf: one story at a time, with enough motion to guide attention without slowing the reader down.
                  </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                  {articleCards.map(([tag, title, image], index) => (
                    <article
                      className={`${index === 1 ? "md:mt-10" : index === 2 ? "md:mt-20" : ""} group border-t border-[#d8d1c2] pt-4 will-change-transform`}
                      data-latest-card
                      key={title}
                    >
                      <div
                        className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-[#e3dccd] shadow-[0_24px_70px_rgba(38,31,20,0.13)] will-change-transform"
                        data-latest-media
                      >
                        <Image
                          alt={`${tag} article cover`}
                          className="object-cover will-change-transform"
                          data-latest-image
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          src={image}
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,25,22,0),rgba(17,25,22,0.24))]" />
                      </div>
                      <div data-latest-meta>
                        <p className="mt-4 text-[0.72rem] font-black uppercase tracking-[0.18em] text-[#63713e]">{tag}</p>
                        <h3 className="mt-2 text-[clamp(1.45rem,2vw,2rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#111916]">{title}</h3>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
          <SiteFooter />
        </main>
      </div>
    </div>
  );
}
