/**
 * Paints the book's pages onto canvases so WebGL can bend them. Layout mirrors
 * the DOM pages in selected-work.tsx (same copy, same hierarchy), drawn at
 * print-like resolution with the site's own Fraunces face.
 */

export const PAGE_W = 900;
export const PAGE_H = Math.round(PAGE_W * 1.36);

type Spread = {
  n: string;
  tag: string;
  title: string;
  deck: string;
  caption: string;
  meta: ReadonlyArray<readonly [string, string]>;
};

const INK = "#1f2018";
const OLIVE_DEEP = "#5a6840";
const PAPER = "#f6f1e6";

function fonts() {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-fraunces").trim() || "Georgia, serif";
  const sans = css.getPropertyValue("--font-geist-sans").trim() || "system-ui, sans-serif";
  return { display, sans };
}

function canvas() {
  const c = document.createElement("canvas");
  c.width = PAGE_W;
  c.height = PAGE_H;
  return c;
}

/** Fine paper grain so pages are not flat fills. */
function grain(ctx: CanvasRenderingContext2D, base: string, amount: number, seed = 1) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * PAGE_W;
    const y = rnd() * PAGE_H;
    const v = rnd();
    ctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${amount * v})` : `rgba(60,48,24,${amount * (1 - v)})`;
    ctx.fillRect(x, y, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines = 8) {
  const words = text.split(" ");
  let line = "";
  let lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      y += lh;
      line = w;
      if (++lines >= maxLines) return y;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
}

function tracked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: "left" | "right" = "left") {
  const chars = [...text];
  const w = chars.reduce((a, ch) => a + ctx.measureText(ch).width + spacing, -spacing);
  let cx = align === "right" ? x - w : x;
  for (const ch of chars) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

const M = 86; // page margin

export function drawCover() {
  const c = canvas();
  const ctx = c.getContext("2d")!;
  const { display, sans } = fonts();
  grain(ctx, "#6d7a52", 0.07, 3);
  // Cloth weave: faint cross-hatching.
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = "#000";
  for (let y = 0; y < PAGE_H; y += 3) ctx.fillRect(0, y, PAGE_W, 1);
  ctx.globalAlpha = 0.035;
  for (let x = 0; x < PAGE_W; x += 3) ctx.fillRect(x, 0, 1, PAGE_H);
  ctx.globalAlpha = 1;

  // Blind-stamped frame.
  ctx.strokeStyle = "rgba(30,34,20,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(M - 30, M - 30, PAGE_W - (M - 30) * 2, PAGE_H - (M - 30) * 2);
  ctx.strokeStyle = "rgba(255,255,240,0.12)";
  ctx.strokeRect(M - 28, M - 28, PAGE_W - (M - 30) * 2, PAGE_H - (M - 30) * 2);

  const deboss = (fn: () => void) => {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,235,0.16)";
    ctx.translate(0, 2);
    fn();
    ctx.restore();
    ctx.fillStyle = "rgba(24,28,16,0.62)";
    fn();
  };

  ctx.textBaseline = "alphabetic";
  ctx.font = `600 58px ${display}`;
  deboss(() => ctx.fillText("Draftloft", M + 10, M + 90));
  ctx.font = `600 22px ${sans}`;
  deboss(() => tracked(ctx, "2026", PAGE_W - M - 10, M + 84, 6, "right"));

  ctx.font = `600 22px ${sans}`;
  deboss(() => tracked(ctx, "SELECTED WORK", M + 10, PAGE_H - 470, 7));
  ctx.font = `450 112px ${display}`;
  deboss(() => {
    ctx.fillText("Three rooms,", M + 4, PAGE_H - 340);
    ctx.fillText("three stories.", M + 4, PAGE_H - 230);
  });
  ctx.font = `600 20px ${sans}`;
  deboss(() => tracked(ctx, "VOL. 01", M + 10, PAGE_H - M - 6, 6));
  return c;
}

export function drawLeft(s: Spread) {
  const c = canvas();
  const ctx = c.getContext("2d")!;
  const { display, sans } = fonts();
  grain(ctx, PAPER, 0.05, Number(s.n) + 10);

  ctx.font = `600 21px ${sans}`;
  ctx.fillStyle = OLIVE_DEEP;
  tracked(ctx, s.tag.toUpperCase(), M, M + 20, 5);
  ctx.fillStyle = "rgba(31,32,24,0.5)";
  tracked(ctx, `REF. ${s.n}`, PAGE_W - M, M + 20, 5, "right");

  ctx.fillStyle = "rgba(31,32,24,0.22)";
  ctx.fillRect(M, M + 64, 110, 2);

  ctx.fillStyle = INK;
  ctx.font = `450 78px ${display}`;
  let y = wrap(ctx, s.title, M, M + 180, PAGE_W - M * 2, 82, 5);

  ctx.font = `400 29px ${display}`;
  ctx.fillStyle = "rgba(31,32,24,0.72)";
  y = wrap(ctx, s.deck, M, y + 36, PAGE_W - M * 2 - 40, 46, 6);

  // A paragraph of running text, set like the opening of the piece.
  ctx.font = `400 22px ${display}`;
  ctx.fillStyle = "rgba(31,32,24,0.42)";
  for (let i = 0; i < 5; i++) ctx.fillRect(M, y + 40 + i * 34, (PAGE_W - M * 2) * (i === 4 ? 0.52 : 0.96 - (i % 2) * 0.05), 2);

  ctx.font = `600 18px ${sans}`;
  ctx.fillStyle = "rgba(31,32,24,0.5)";
  s.meta.forEach(([k, v], i) => {
    const yy = PAGE_H - M - (s.meta.length - 1 - i) * 34;
    tracked(ctx, k.toUpperCase(), M, yy, 4);
    tracked(ctx, v.toUpperCase(), M + 150, yy, 4);
  });
  return c;
}

export function drawRight(s: Spread, img: HTMLImageElement | null) {
  const c = canvas();
  const ctx = c.getContext("2d")!;
  const { display, sans } = fonts();
  grain(ctx, PAPER, 0.05, Number(s.n) + 20);

  const x = M;
  const y = M;
  const w = PAGE_W - M * 2;
  const h = PAGE_H - M * 2 - 120;
  ctx.fillStyle = "#e6dfcd";
  ctx.fillRect(x, y, w, h);
  if (img && img.naturalWidth) {
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * r;
    const ih = img.naturalHeight * r;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.filter = "saturate(0.72) contrast(0.96) sepia(0.12)";
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
    ctx.restore();
    // Ink sits in the paper: a warm multiply wash keeps the photo from glowing.
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(240,228,205,0.35)";
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = "source-over";
  }

  ctx.fillStyle = "rgba(31,32,24,0.15)";
  ctx.fillRect(M, PAGE_H - M - 82, w, 2);
  ctx.font = `italic 400 26px ${display}`;
  ctx.fillStyle = "rgba(31,32,24,0.62)";
  ctx.fillText(s.caption, M, PAGE_H - M - 30);
  ctx.font = `600 19px ${sans}`;
  ctx.fillStyle = OLIVE_DEEP;
  tracked(ctx, "READ →", PAGE_W - M, PAGE_H - M - 30, 5, "right");
  return c;
}

export function drawEnd() {
  const c = canvas();
  const ctx = c.getContext("2d")!;
  const { display, sans } = fonts();
  grain(ctx, "#ece4d4", 0.06, 77);
  ctx.fillStyle = "rgba(31,32,24,0.55)";
  ctx.font = `600 20px ${sans}`;
  tracked(ctx, "DRAFTLOFT", M, M + 20, 6);
  ctx.fillStyle = INK;
  ctx.font = `450 66px ${display}`;
  wrap(ctx, "Keep the pages you mean to return to.", M, PAGE_H / 2 - 40, PAGE_W - M * 2 - 60, 74);
  ctx.fillStyle = "rgba(31,32,24,0.5)";
  ctx.font = `600 18px ${sans}`;
  tracked(ctx, "VOL. 01 — 2026", M, PAGE_H - M, 5);
  return c;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
