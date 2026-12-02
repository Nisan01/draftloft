/**
 * The journey is one number, P, from 0 to 5. Integer k means "scene k+1 has fully arrived";
 * the last stretch of each unit is the morph into the next scene. The WebGL world and every
 * DOM layer read the same P, so the camera, the books and the typography can never drift apart.
 *
 *   0 ─ hero (shelf)   1 ─ discover (books → stories)   2 ─ rooms   3 ─ notebook   4 ─ shelf + CTA   5
 */

/** Scroll length of each unit, in viewport heights. Rooms and the notebook have the most to show. */
export const UNIT_VH = [1.3, 2.1, 2.6, 2.6, 1.2] as const;
export const UNIT_VH_NARROW = [1.1, 1.7, 2.0, 2.0, 1.0] as const;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Discover: when featured story f leaves the shelf and when it has landed beside its preview. */
export const featuredWindow = (f: number) => [1.0 + f * 0.2, 1.32 + f * 0.2] as const;

/** Rooms: the camera visits one Room per 0.13 of P. */
export const ROOMS_START = 2.15;
export const ROOM_STEP = 0.13;
export const activeRoom = (p: number, count: number) =>
  Math.max(0, Math.min(count - 1, Math.floor((p - ROOMS_START + 0.04) / ROOM_STEP)));

/** Notebook: local progress through scene 04 and the beats inside it. */
export function notebookBeats(p: number) {
  const s = span(p, 3.0, 3.8);
  return {
    s,
    cover: easeInOut(span(s, 0.0, 0.22)),
    leaf: easeInOut(span(s, 0.2, 0.4)),
    title: span(s, 0.4, 0.62),
    body: span(s, 0.58, 0.78),
    stamp: easeOut(span(s, 0.8, 0.9)),
  };
}

/** Which writing step (0 open, 1 title, 2 publish) the notebook is on. */
export const writeStep = (p: number) => {
  const { s } = notebookBeats(p);
  return s < 0.38 ? 0 : s < 0.78 ? 1 : 2;
};
