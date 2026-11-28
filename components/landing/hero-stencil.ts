/**
 * The hero stencil: the paper with the headline cut out of it.
 *
 * Built from the live <h1> (which stays in the DOM, transparent, for selection
 * and assistive tech): every word is measured where the browser laid it out and
 * redrawn as a hole in an SVG mask with the same face, axes and width. The full
 * stop is drawn as a circle we own, so the zoom can aim at its exact centre.
 */

const NS = "http://www.w3.org/2000/svg";

export type Stencil = {
  /** The group that zooms (inside the mask). */
  zoom: SVGGElement;
  /** Word cut-outs in reading order, for the entrance. */
  words: SVGElement[];
  /** Zoom origin in SVG user units (= stage px). */
  origin: { x: number; y: number };
  /** Scale at which the full stop covers the whole stage. */
  scaleMax: number;
};

let uid = 0;

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
}

export function buildStencil(svg: SVGSVGElement, stage: HTMLElement, h1: HTMLElement): Stencil | null {
  const base = stage.getBoundingClientRect();
  const W = Math.round(base.width);
  const H = Math.round(base.height);
  if (!W || !H) return null;

  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const id = `dl-stencil-${++uid}`;
  const defs = el("defs", {});
  const mask = el("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H });
  mask.append(el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff" }));
  const zoom = el("g", {});
  mask.append(zoom);

  defs.append(mask);

  // The surface: warm ivory lit softly from the upper left, with a fine seamless grain.
  // No scanned paper: everything is vector and noise, so it stays crisp at any size and zoom.
  const light = el("radialGradient", { id: `${id}-light`, cx: "22%", cy: "18%", r: "95%" });
  light.append(
    el("stop", { offset: "0", "stop-color": "#fdfaf4" }),
    el("stop", { offset: "0.55", "stop-color": "#f5efe4" }),
    el("stop", { offset: "1", "stop-color": "#e9e0cf" }),
  );
  const grainTile =
    "data:image/svg+xml," +
    encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.25 0 0 0 0 0.2 0 0 0 0 0.1 0 0 0 0.11 0'/></filter><rect width='220' height='220' filter='url(#n)'/></svg>",
    );
  const grain = el("pattern", { id: `${id}-grain`, patternUnits: "userSpaceOnUse", width: 220, height: 220 });
  grain.append(el("image", { href: grainTile, width: 220, height: 220 }));
  defs.append(light, grain);

  const paper = el("g", { mask: `url(#${id})` });
  paper.append(
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id}-light)` }),
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id}-grain)` }),
  );
  svg.append(defs, paper);

  // ---- cut the words
  const measure = document.createElement("canvas").getContext("2d")!;
  const range = document.createRange();
  const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
  const words: SVGElement[] = [];
  let period: { x: number; base: number; size: number } | null = null;

  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);

  nodes.forEach((node, ni) => {
    const text = node.textContent ?? "";
    const parent = node.parentElement!;
    const cs = getComputedStyle(parent);
    const size = parseFloat(cs.fontSize);
    measure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      let word = m[0];
      const isLast = ni === nodes.length - 1 && m.index + word.length >= text.trimEnd().length;
      const endsWithStop = isLast && word.endsWith(".");
      if (endsWithStop) word = word.slice(0, -1);

      range.setStart(node, m.index);
      range.setEnd(node, m.index + word.length);
      const r = range.getBoundingClientRect();
      const tm = measure.measureText(word);
      const asc = tm.fontBoundingBoxAscent ?? size * 0.9;
      const desc = tm.fontBoundingBoxDescent ?? size * 0.25;
      const baseline = r.top + (r.height - (asc + desc)) / 2 + asc - base.top;

      const t = el("text", {
        x: (r.left - base.left).toFixed(2),
        y: baseline.toFixed(2),
        fill: "#000",
        textLength: r.width.toFixed(2),
        lengthAdjust: "spacingAndGlyphs",
      });
      t.textContent = word;
      t.setAttribute(
        "style",
        `font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-style:${cs.fontStyle};font-variation-settings:${cs.fontVariationSettings};letter-spacing:${cs.letterSpacing}`,
      );
      zoom.append(t);
      words.push(t);

      if (endsWithStop) {
        range.setStart(node, m.index + word.length);
        range.setEnd(node, m.index + word.length + 1);
        const pr = range.getBoundingClientRect();
        period = { x: pr.left - base.left + pr.width * 0.4, base: baseline, size };
      }
    }
  });
  range.detach();
  if (!period) return null;

  // The full stop: a round dot sitting on the baseline, cut like the letters.
  const p = period as { x: number; base: number; size: number };
  const rad = p.size * 0.068;
  const origin = { x: p.x, y: p.base - rad * 1.02 };
  const dot = el("circle", { cx: origin.x.toFixed(2), cy: origin.y.toFixed(2), r: rad.toFixed(2), fill: "#000" });
  zoom.append(dot);
  words.push(dot);

  // Scale until the dot's edge clears the farthest corner of the stage.
  const far = Math.max(
    Math.hypot(origin.x, origin.y),
    Math.hypot(W - origin.x, origin.y),
    Math.hypot(origin.x, H - origin.y),
    Math.hypot(W - origin.x, H - origin.y),
  );
  return { zoom, words, origin, scaleMax: (far / rad) * 1.08 };
}
