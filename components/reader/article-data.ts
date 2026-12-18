/**
 * Dummy article bodies for the reader, built from the Explore / Room stories until the
 * database exists. Every slug that Explore, Rooms or Account links to resolves here.
 */
import { ROOMS, STORIES, roomCover, storiesFor, type Room, type Story } from "@/components/explore/content";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "img"; src: string; caption: string; size?: "s" | "m" | "l" };

export type Article = Story & { image: string; published: string; blocks: Block[]; authorUsername?: string | null; authorImage?: string | null; dek?: string | null };

/** Every story the site links to, de-duplicated by slug. */
function allStories(): Story[] {
  const map = new Map<string, Story>();
  for (const s of STORIES) map.set(s.slug, s);
  for (const r of ROOMS) for (const s of storiesFor(r.name)) if (!map.has(s.slug)) map.set(s.slug, s);
  return [...map.values()];
}

export const findStory = (slug: string) => allStories().find((s) => s.slug === slug);
export const allSlugs = () => allStories().map((s) => s.slug);

/** Small deterministic hash so each story gets its own mix of paragraphs. */
function seed(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const POOL = [
  "I did not plan to write any of this down. It began as a habit of noticing, the way you notice a sound only after it stops, and somewhere along the way the noticing turned into sentences.",
  "There is a particular kind of quiet that arrives when you stop trying to make something happen. I found it slowly, and mostly by accident, in the small hours when nobody needed anything from me.",
  "Most of the people I spoke to had the same first answer, and a very different second one. The first answer was the one they had practised. The second was the true one, and it usually came after a long pause.",
  "It would be easy to tell this as a story about patience. It is closer to a story about attention: about what happens when you look at one ordinary thing for long enough that it stops being ordinary.",
  "I kept a notebook the whole time. Reading it back now, the handwriting changes halfway through. It gets slower, rounder, less in a hurry to reach the end of the line.",
  "Nobody warns you how much of any project is waiting. Waiting for light, for an answer, for the second coat to dry, for the part of your brain that knows what comes next to finally speak up.",
  "When I describe this to friends they ask what the point was. I understand the question. I am still not sure the point is the right thing to be asking about.",
  "What surprised me most was how generous people were with their time, once it was clear I was not in a hurry. A stranger will tell you almost anything if you let the silence sit long enough.",
  "The mistakes taught me more than the successes, but only because I wrote them down. A mistake you do not record is just a bad afternoon. A mistake you record becomes a map.",
  "By the end I had stopped measuring progress in finished things. I measured it in how quickly I could return to the work after leaving it, and how little I dreaded coming back.",
  "There were days when nothing worked at all. I learned to count those days too. They were part of the shape, the way rests are part of a piece of music.",
  "If you take one thing from this, let it be small: start before you feel ready. Readiness, I have found, is mostly something you notice afterwards, looking back.",
  "I still think about that week more than I expected to. Not the big moments, but the in-between ones: a cup left cooling on a windowsill, a door that never quite closed.",
  "Looking back, the turning point was not dramatic. It was a Tuesday. Someone asked me a simple question, and for the first time I did not have a ready answer.",
];

const HEADS = ["Where it started", "The long middle", "What changed", "What I would tell you", "Afterwards"];

const QUOTES = [
  "You do not find the time. You notice where it was hiding all along.",
  "The second answer is always the true one.",
  "A mistake you write down becomes a map.",
  "Readiness is something you notice afterwards.",
];

const CAPTIONS = ["An early morning, before anyone else was awake.", "The view I kept coming back to.", "Somewhere in the long middle of it all."];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

function photos(room: Room) {
  return ROOMS.find((r) => r.name === room)!.photos.map((p) => `/rooms/${p}.jpg`);
}

export function getArticle(slug: string): Article | null {
  const s = findStory(slug);
  if (!s) return null;
  const h = seed(slug);
  const pick = (n: number) => POOL[(h + n * 5) % POOL.length];
  const pics = photos(s.room);
  const image = s.image ?? roomCover(s.room);
  const second = pics.find((p) => p !== image) ?? pics[0];
  const third = pics.find((p) => p !== image && p !== second) ?? second;

  const blocks: Block[] = [
    { type: "p", text: s.taste + " " + pick(0) },
    { type: "p", text: pick(1) },
    { type: "h2", text: HEADS[h % 2] },
    { type: "p", text: pick(2) },
    { type: "img", src: second, caption: CAPTIONS[h % CAPTIONS.length] },
    { type: "p", text: pick(3) },
    { type: "p", text: pick(4) },
    { type: "quote", text: QUOTES[h % QUOTES.length] },
    { type: "p", text: pick(5) },
    { type: "h2", text: HEADS[2 + (h % 3)] },
    { type: "p", text: pick(6) },
    { type: "img", src: third, caption: CAPTIONS[(h + 1) % CAPTIONS.length] },
    { type: "p", text: pick(7) },
    { type: "p", text: pick(8) },
    { type: "p", text: pick(9) },
  ];

  return { ...s, image, published: `${1 + (h % 27)} ${MONTHS[h % MONTHS.length]} 2026`, blocks };
}

/** Up to three other stories from the same Room, for the end of the article. */
export function moreFrom(a: Story) {
  return storiesFor(a.room)
    .filter((s) => s.slug !== a.slug)
    .slice(0, 3);
}
