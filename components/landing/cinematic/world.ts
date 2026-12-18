import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DRAFT, PALETTE, ROOMS, STORIES, type Story } from "./content";
import {
  clamp01,
  easeInOut,
  easeOut,
  featuredWindow,
  notebookBeats,
  smooth,
  span,
} from "./journey";

/**
 * The literary world: a bookshelf whose books become stories, then Rooms, then make way for a
 * notebook whose finished page becomes a book and returns to the shelf.
 *
 * Nothing here keeps animation state. Every pose is computed from the journey progress P (plus a
 * slow clock for ambient drift), so scrolling backwards lands on exactly the same frames.
 */

export type World = {
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  resize: () => void;
  dispose: () => void;
};

type Opts = { narrow: boolean; lowPower: boolean; still?: boolean };

const FOV = 35;
const GROUND_Y = -2;
const ROW_BASE = [-1.9, -0.55, 0.8];
const GAP = { x: 0.6, row: 1, w: 0.26, h: 1.12, d: 0.7 }; // where the published story is shelved
const FEATURED_SLOTS = [
  { row: 0, x: -1.55 },
  { row: 1, x: -0.35 },
  { row: 2, x: 1.75 },
];
const BOOK_COLORS = ["#37372F", "#8B9A6E", "#EAE2D6", "#C9B79C", "#5A6840", "#A3563B", "#F2EBDD", "#2F3A2A", "#B9A27F", "#7E8B9A", "#D8CDB9"];

/* ---------------------------------------------------------------- helpers */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function displayFont() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-fraunces").trim();
  return v || "Georgia, serif";
}

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, ctx, canvas: c };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** A leaf hinged on the spine (local x = 0), bent along its width. turn 0 = lying right, 1 = lying left. */
function bendLeaf(geo: THREE.PlaneGeometry, width: number, turn: number, zRight: number, zLeft: number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const seg = (geo.parameters.widthSegments ?? 1) + 0;
  const ds = width / seg;
  const theta = Math.PI * turn;
  const curl = Math.sin(Math.PI * turn) * 0.85; // the free edge trails behind the spine
  const z0 = zRight + (zLeft - zRight) * smooth(turn);
  const xs: number[] = [0];
  const zs: number[] = [0];
  for (let i = 1; i <= seg; i++) {
    const a = theta - curl * ((i - 0.5) / seg);
    xs.push(xs[i - 1] + Math.cos(a) * ds);
    zs.push(zs[i - 1] + Math.sin(a) * ds);
  }
  const cols = seg + 1;
  for (let v = 0; v < pos.count; v++) {
    const i = v % cols;
    pos.setX(v, xs[i]);
    pos.setZ(v, zs[i] + z0);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function makeLeafGeometry(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h, 24, 1);
  g.translate(w / 2, 0, 0);
  return g;
}

/* ---------------------------------------------------------------- textures */

function drawCover(ctx: CanvasRenderingContext2D, story: Story, color: string, img?: HTMLImageElement) {
  const { width: W, height: H } = ctx.canvas;
  const font = displayFont();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (img) {
    // Tipped-in photograph, like a dust jacket plate.
    const pw = W - 96;
    const ph = H * 0.46;
    const s = Math.max(pw / img.width, ph / img.height);
    const sw = pw / s;
    const sh = ph / s;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 48, H - ph - 48, pw, ph);
  } else {
    ctx.fillStyle = "rgba(247,242,235,0.12)";
    ctx.fillRect(48, H * 0.54 - 48, W - 96, H * 0.46);
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `600 22px ${font}`;
  ctx.fillText(story.tag.toUpperCase(), 48, 76);
  ctx.fillRect(48, 96, 56, 2);
  ctx.font = `500 50px ${font}`;
  wrap(ctx, story.title, W - 96)
    .slice(0, 4)
    .forEach((l, i) => ctx.fillText(l, 48, 170 + i * 58));
  ctx.font = `italic 400 26px ${font}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(story.author, 48, H * 0.54 - 76);
  ctx.globalAlpha = 1;
}

function drawSpineBands(ctx: CanvasRenderingContext2D) {
  const { width: W, height: H } = ctx.canvas;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, H * 0.08, W, H * 0.018);
  ctx.fillRect(0, H * 0.11, W, H * 0.008);
  ctx.fillRect(0, H * 0.88, W, H * 0.018);
  ctx.fillStyle = "rgba(255,255,255,0.0)";
}

type PageState = { chars: number; body: number; stamp: number };

function drawWritingPage(ctx: CanvasRenderingContext2D, st: PageState) {
  const { width: W, height: H } = ctx.canvas;
  const font = displayFont();
  ctx.fillStyle = "#FBF8F3";
  ctx.fillRect(0, 0, W, H);
  // Rules and margin.
  ctx.strokeStyle = "rgba(55,55,47,0.07)";
  ctx.lineWidth = 2;
  for (let y = 300; y < H - 80; y += 64) {
    ctx.beginPath();
    ctx.moveTo(80, y);
    ctx.lineTo(W - 80, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(139,154,110,0.35)";
  ctx.beginPath();
  ctx.moveTo(110, 60);
  ctx.lineTo(110, H - 60);
  ctx.stroke();

  ctx.fillStyle = PALETTE.oliveDeep;
  ctx.font = `600 22px ${font}`;
  ctx.fillText("DRAFT 01", 140, 110);

  const typed = DRAFT.title.slice(0, st.chars);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `500 76px ${font}`;
  const lines = wrap(ctx, typed, W - 260);
  lines.forEach((l, i) => ctx.fillText(l, 140, 210 + i * 86));
  if (st.chars < DRAFT.title.length && st.chars > 0) {
    const last = lines[lines.length - 1] ?? "";
    const x = 140 + ctx.measureText(last).width + 8;
    const y = 210 + (lines.length - 1) * 86;
    ctx.fillStyle = PALETTE.olive;
    ctx.fillRect(x, y - 62, 5, 74);
  }
  if (st.chars >= DRAFT.title.length) {
    ctx.font = `italic 400 30px ${font}`;
    ctx.fillStyle = "rgba(55,55,47,0.6)";
    ctx.fillText(DRAFT.byline, 140, 210 + lines.length * 86 + 10);
  }

  // Body: ink lines laid down as the draft grows.
  const top = 210 + Math.max(2, lines.length) * 86 + 90;
  const widths = [0.92, 0.86, 0.95, 0.7, 0.9, 0.82, 0.55];
  ctx.fillStyle = "rgba(55,55,47,0.22)";
  widths.forEach((w, i) => {
    const t = clamp01(st.body * widths.length - i);
    if (t <= 0) return;
    const y = top + i * 64;
    const full = (W - 280) * w;
    ctx.beginPath();
    ctx.roundRect(140, y, full * t, 14, 7);
    ctx.fill();
  });

  if (st.stamp > 0) {
    ctx.save();
    ctx.globalAlpha = st.stamp;
    ctx.translate(W - 230, H - 230);
    ctx.rotate(-0.22);
    const sc = 1.25 - 0.25 * st.stamp;
    ctx.scale(sc, sc);
    ctx.strokeStyle = PALETTE.oliveDeep;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 104, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.oliveDeep;
    ctx.textAlign = "center";
    ctx.font = `700 30px ${font}`;
    ctx.fillText("PUBLISHED", 0, 4);
    ctx.font = `italic 400 22px ${font}`;
    ctx.fillText("on Draftloft", 0, 40);
    ctx.restore();
  }
}

function drawLeftPage(ctx: CanvasRenderingContext2D) {
  const { width: W, height: H } = ctx.canvas;
  const font = displayFont();
  ctx.fillStyle = "#F6F1E8";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(55,55,47,0.55)";
  ctx.font = `italic 400 40px ${font}`;
  ctx.fillText("Notes before writing", 120, 180);
  ctx.font = `italic 300 32px ${font}`;
  ["· start with the sound of the kettle", "· the neighbour who whistles", "· what silence actually sounds like", "· keep it short. then cut it."].forEach((l, i) =>
    ctx.fillText(l, 120, 290 + i * 70),
  );
  ctx.strokeStyle = "rgba(139,154,110,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W - 220, H - 260, 70, 0, Math.PI * 1.7);
  ctx.stroke();
}

function drawCoverBoard(ctx: CanvasRenderingContext2D) {
  const { width: W, height: H } = ctx.canvas;
  const font = displayFont();
  ctx.fillStyle = PALETTE.oliveDeep;
  ctx.fillRect(0, 0, W, H);
  // Cloth grain.
  const r = rng(7);
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let i = 0; i < 2400; i++) ctx.fillRect(r() * W, r() * H, 2, 2);
  ctx.strokeStyle = "rgba(247,242,235,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, W - 140, H - 140);
  ctx.fillStyle = "rgba(247,242,235,0.88)";
  ctx.textAlign = "center";
  ctx.font = `italic 400 88px ${font}`;
  ctx.fillText("Draftloft", W / 2, H / 2 - 10);
  ctx.font = `600 24px ${font}`;
  ctx.fillText("A NOTEBOOK FOR STORIES", W / 2, H / 2 + 60);
}

function drawWood(ctx: CanvasRenderingContext2D) {
  const { width: W, height: H } = ctx.canvas;
  ctx.fillStyle = "#D3BC97";
  ctx.fillRect(0, 0, W, H);
  const r = rng(21);
  // Long grain running along the boards, with the odd darker figure.
  for (let i = 0; i < 140; i++) {
    const y = r() * H;
    ctx.strokeStyle = `rgba(${r() < 0.5 ? "120,88,52" : "240,224,196"},${0.06 + r() * 0.12})`;
    ctx.lineWidth = 0.6 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * (2 + r() * 4));
    ctx.stroke();
  }
}

/** Back panel: olive planks, each compartment shaded at the top where the board above shadows it. */
function drawBackPanel(ctx: CanvasRenderingContext2D, rows: Array<[number, number]>) {
  const { width: W, height: H } = ctx.canvas;
  ctx.fillStyle = "#56643C";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(20,26,12,0.35)";
  ctx.lineWidth = 2;
  for (let x = W / 9; x < W; x += W / 9) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (const [top, bottom] of rows) {
    const g = ctx.createLinearGradient(0, top * H, 0, bottom * H);
    g.addColorStop(0, "rgba(16,20,10,0.6)");
    g.addColorStop(0.35, "rgba(16,20,10,0.12)");
    g.addColorStop(1, "rgba(16,20,10,0.25)");
    ctx.fillStyle = g;
    ctx.fillRect(0, top * H, W, (bottom - top) * H);
    // Side walls darken the corners too.
    const l = ctx.createLinearGradient(0, 0, W * 0.06, 0);
    l.addColorStop(0, "rgba(16,20,10,0.35)");
    l.addColorStop(1, "rgba(16,20,10,0)");
    ctx.fillStyle = l;
    ctx.fillRect(0, top * H, W * 0.06, (bottom - top) * H);
    const rr = ctx.createLinearGradient(W * 0.94, 0, W, 0);
    rr.addColorStop(0, "rgba(16,20,10,0)");
    rr.addColorStop(1, "rgba(16,20,10,0.35)");
    ctx.fillStyle = rr;
    ctx.fillRect(W * 0.94, top * H, W * 0.06, (bottom - top) * H);
  }
}

function drawPlaque(ctx: CanvasRenderingContext2D) {
  const { width: W, height: H } = ctx.canvas;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#D9BE82");
  g.addColorStop(0.45, "#B8955A");
  g.addColorStop(0.55, "#C8A86C");
  g.addColorStop(1, "#9C7A42");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(60,44,20,0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.fillStyle = "rgba(60,44,20,0.6)";
  for (const x of [28, W - 28]) {
    ctx.beginPath();
    ctx.arc(x, H / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `italic 500 ${Math.round(H * 0.56)}px ${displayFont()}`;
  // Engraved: a light lip under dark lettering.
  ctx.fillStyle = "rgba(255,240,205,0.55)";
  ctx.fillText("Draftloft", W / 2, H / 2 + 3);
  ctx.fillStyle = "#3A2C16";
  ctx.fillText("Draftloft", W / 2, H / 2);
}

/* ---------------------------------------------------------------- the world */

export function createWorld(canvas: HTMLCanvasElement, opts: Opts): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lowPower, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.lowPower ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const shadows = !opts.lowPower;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const paper = new THREE.Color(PALETTE.paper);
  scene.background = paper;
  scene.fog = new THREE.Fog(paper, 12, 34);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  let narrow = opts.narrow;
  let vw = 1;
  let vh = 1;
  let aspect = 1;

  /* lights */
  scene.add(new THREE.HemisphereLight("#fffaf0", "#cfc3ad", 1.25));
  const sun = new THREE.DirectionalLight("#fff0da", 2.1);
  sun.position.set(5, 8, 7);
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -12;
    sc.right = 12;
    sc.top = 9;
    sc.bottom = -6;
    sc.near = 1;
    sc.far = 30;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 4;
  }
  scene.add(sun);
  // A warm pool of light over whatever the camera is looking at, so nothing reads flat.
  const lamp = new THREE.SpotLight("#ffd9a8", 38, 22, 0.55, 0.85, 1.4);
  scene.add(lamp, lamp.target);
  const rim = new THREE.DirectionalLight(PALETTE.olive, 0.6);
  rim.position.set(-6, 3, -4);
  scene.add(rim);

  /* ground */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: PALETTE.beige, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = GROUND_Y;
  ground.receiveShadow = true;
  scene.add(ground);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  /* ------------------------------------------------ shelf frame */
  // Solid oak, softened edges, a crown with the house name, and shaded compartments.
  const shelf = new THREE.Group();
  const woodArt = canvasTexture(1024, 256, drawWood);
  track(woodArt.tex);
  const wood = track(new THREE.MeshStandardMaterial({ map: woodArt.tex, roughness: 0.62 }));
  const panelTop = 2.17;
  const panelH = 4.2;
  const backArt = canvasTexture(1024, 700, (ctx) =>
    drawBackPanel(
      ctx,
      ROW_BASE.map((base, i) => {
        const ceiling = (i < ROW_BASE.length - 1 ? ROW_BASE[i + 1] : 2.15) - 0.08;
        return [(panelTop - ceiling) / panelH, (panelTop - base) / panelH] as [number, number];
      }),
    ),
  );
  track(backArt.tex);
  const back = track(new THREE.MeshStandardMaterial({ map: backArt.tex, roughness: 0.9 }));
  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, round = 0.018) => {
    const geo = round > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(round, h / 2 - 0.001, w / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(track(geo), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    shelf.add(mesh);
    return mesh;
  };
  [...ROW_BASE, 2.15].forEach((y) => addBox(6.2, 0.08, 0.86, 0, y - 0.04, -0.02, wood));
  addBox(0.12, 4.5, 0.9, -3.12, 0.2, -0.02, wood, 0.03);
  addBox(0.12, 4.5, 0.9, 3.12, 0.2, -0.02, wood, 0.03);
  const panel = addBox(6.2, panelH, 0.04, 0, panelTop - panelH / 2, -0.44, back, 0);
  panel.castShadow = false;
  // Crown cap and its nameplate.
  addBox(6.6, 0.3, 1.0, 0, 2.3, -0.02, wood, 0.05);
  addBox(6.75, 0.06, 1.08, 0, 2.47, -0.02, wood, 0.025);
  const plaqueArt = canvasTexture(768, 128, drawPlaque);
  track(plaqueArt.tex);
  const plaque = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.5, 0.2, 0.025, 2, 0.008)),
    track(new THREE.MeshStandardMaterial({ map: plaqueArt.tex, metalness: 0.45, roughness: 0.32 })),
  );
  plaque.position.set(0, 2.3, 0.49);
  shelf.add(plaque);
  // Plinth: the case stands on a kick, not straight on the floor.
  addBox(6.5, 0.12, 0.96, 0, GROUND_Y + 0.06, 0.0, wood, 0.03);
  scene.add(shelf);

  /* ------------------------------------------------ book layout */
  type Book = {
    slot: THREE.Vector3;
    size: THREE.Vector3;
    tilt: number;
    room: number;
    ring: number; // index within its room
    delay: number;
    sky: THREE.Vector3;
    seed: number;
  };
  const rand = rng(11);
  const books: Book[] = [];
  const featured: Book[] = [];
  // One small stack of books lying flat in two of the rows, as a real shelf would have.
  const STACK_AT: Record<number, number> = { 0: 2.0, 2: -2.55 };
  const mk = (slot: THREE.Vector3, size: THREE.Vector3, tilt: number): Book => ({
    slot,
    size,
    tilt,
    room: 0,
    ring: 0,
    delay: rand(),
    sky: new THREE.Vector3((rand() - 0.5) * 18, 8 + rand() * 4, -3 - rand() * 6),
    seed: rand() * 100,
  });
  ROW_BASE.forEach((base, row) => {
    let x = -2.98;
    let stacked = false;
    while (x < 2.9) {
      if (!stacked && STACK_AT[row] !== undefined && x >= STACK_AT[row]) {
        stacked = true;
        let y = base;
        const len = 0.92;
        for (let k = 0; k < 4; k++) {
          const th = 0.08 + rand() * 0.07;
          const l = len - rand() * 0.14;
          books.push(mk(new THREE.Vector3(x + len / 2 + (rand() - 0.5) * 0.05, y + th / 2, -0.02), new THREE.Vector3(th, l, 0.58 + rand() * 0.1), Math.PI / 2));
          y += th;
        }
        x += len + 0.04;
        continue;
      }
      const f = FEATURED_SLOTS.findIndex((s) => s.row === row && x >= s.x - 0.3 && x < s.x);
      if (row === GAP.row && x > GAP.x - GAP.w / 2 - 0.2 && x < GAP.x + GAP.w / 2) {
        x = GAP.x + GAP.w / 2 + 0.02;
        continue;
      }
      const isFeatured = f >= 0 && featured[f] === undefined;
      const w = isFeatured ? 0.2 : 0.1 + rand() * 0.14;
      if (x + w > 2.98) break;
      const h = isFeatured ? 1.1 : 0.78 + rand() * 0.42;
      const d = isFeatured ? 0.7 : 0.56 + rand() * 0.16;
      // Every book stands straight: a leaning box would cut into its neighbour and flicker.
      const lean = 0;
      rand();
      const b = mk(new THREE.Vector3(x + w / 2, base + h / 2, (0.7 - d) / 2 - 0.02), new THREE.Vector3(w, h, d), lean);
      if (isFeatured) featured[f] = b;
      else books.push(b);
      x += w + (rand() < 0.15 ? 0.04 : 0.006);
    }
  });
  // Rooms: a roughly even share of the shelf each; the featured stories join their own Room.
  const roomCounts = ROOMS.map(() => 0);
  books.forEach((b, i) => {
    b.room = i % ROOMS.length;
    b.ring = roomCounts[b.room]++;
  });
  featured.forEach((b, f) => {
    b.room = STORIES[f].room;
    b.ring = roomCounts[b.room]++;
  });

  // Rooms are told in the page itself (scene 03); here the books just lift away while it plays.
  const ROOM_SCALE = 1;

  /* ------------------------------------------------ book meshes */
  const bands = canvasTexture(32, 256, drawSpineBands);
  track(bands.tex);
  const coverMat = track(new THREE.MeshStandardMaterial({ map: bands.tex, roughness: 0.78 }));
  const pagesMat = track(new THREE.MeshStandardMaterial({ color: "#F4EEE2", roughness: 0.95 }));
  const coverGeo = track(new THREE.BoxGeometry(1, 1, 0.97).translate(0, 0, 0.015));
  const pagesGeo = track(new THREE.BoxGeometry(0.86, 0.96, 0.98).translate(0, 0, -0.01));
  const coverInst = new THREE.InstancedMesh(coverGeo, coverMat, books.length);
  const pagesInst = new THREE.InstancedMesh(pagesGeo, pagesMat, books.length);
  const col = new THREE.Color();
  books.forEach((b, i) => {
    col.set(BOOK_COLORS[Math.floor(b.seed * 7.3) % BOOK_COLORS.length]);
    coverInst.setColorAt(i, col);
  });
  for (const m of [coverInst, pagesInst]) {
    m.castShadow = shadows;
    m.receiveShadow = shadows;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
  }

  const covers = STORIES.map((story, f) => {
    const color = [PALETTE.oliveDeep, PALETTE.ink, "#A3563B"][f];
    const t = canvasTexture(512, 806, (ctx) => drawCover(ctx, story, color));
    track(t.tex);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      drawCover(t.ctx, story, color, img);
      t.tex.needsUpdate = true;
    };
    img.src = story.image.replace(/w=\d+&h=\d+/, "w=480&h=360");
    const spine = track(new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
    const face = track(new THREE.MeshStandardMaterial({ map: t.tex, roughness: 0.7 }));
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(1, 1, 1)), [face, spine, pagesMat, pagesMat, spine, pagesMat]);
    mesh.castShadow = shadows;
    scene.add(mesh);
    return mesh;
  });

  /* ------------------------------------------------ notebook */
  const NB = { w: 1.5, h: 2.0 };
  const notebook = new THREE.Group();
  const nbBoard = track(new THREE.MeshStandardMaterial({ color: "#4D5A36", roughness: 0.9 }));
  const nbPaper = track(new THREE.MeshStandardMaterial({ color: "#F4EEE2", roughness: 0.95 }));
  const boardMesh = new THREE.Mesh(track(new THREE.BoxGeometry(NB.w * 2 + 0.12, NB.h + 0.12, 0.05)), nbBoard);
  boardMesh.position.z = -0.025;
  boardMesh.castShadow = shadows;
  notebook.add(boardMesh);
  for (const side of [-1, 1]) {
    const block = new THREE.Mesh(track(new THREE.BoxGeometry(NB.w - 0.02, NB.h - 0.04, 0.06)), nbPaper);
    block.position.set((side * NB.w) / 2, 0, 0.03);
    notebook.add(block);
  }
  const writing = canvasTexture(1024, 1365, (ctx) => drawWritingPage(ctx, { chars: 0, body: 0, stamp: 0 }));
  const leftArt = canvasTexture(1024, 1365, drawLeftPage);
  const coverArt = canvasTexture(1024, 1365, drawCoverBoard);
  [writing.tex, leftArt.tex, coverArt.tex].forEach(track);
  const rightPage = new THREE.Mesh(track(new THREE.PlaneGeometry(NB.w - 0.04, NB.h - 0.06)), track(new THREE.MeshStandardMaterial({ map: writing.tex, roughness: 0.95 })));
  rightPage.position.set(NB.w / 2, 0, 0.0605);
  notebook.add(rightPage);
  const leftPage = new THREE.Mesh(track(new THREE.PlaneGeometry(NB.w - 0.04, NB.h - 0.06)), track(new THREE.MeshStandardMaterial({ map: leftArt.tex, roughness: 0.95 })));
  leftPage.position.set(-NB.w / 2, 0, 0.0605);
  notebook.add(leftPage);

  const coverGeoLeaf = track(makeLeafGeometry(NB.w + 0.04, NB.h + 0.1));
  const coverFront = new THREE.Mesh(coverGeoLeaf, track(new THREE.MeshStandardMaterial({ map: coverArt.tex, roughness: 0.85, side: THREE.FrontSide })));
  const coverBack = new THREE.Mesh(coverGeoLeaf, track(new THREE.MeshStandardMaterial({ color: PALETTE.beige, roughness: 0.9, side: THREE.BackSide })));
  coverFront.castShadow = shadows;
  const leafGeo = track(makeLeafGeometry(NB.w - 0.04, NB.h - 0.06));
  const leafMat = track(new THREE.MeshStandardMaterial({ color: "#FBF8F3", roughness: 0.95, side: THREE.DoubleSide }));
  const leaf = new THREE.Mesh(leafGeo, leafMat);
  notebook.add(coverFront, coverBack, leaf);
  scene.add(notebook);
  const NB_POS = new THREE.Vector3(0, -1.05, 0.9);
  const NB_TILT = -1.0;

  /* ------------------------------------------------ the published story */
  const spineArt = canvasTexture(64, 512, (ctx) => {
    ctx.fillStyle = PALETTE.olive;
    ctx.fillRect(0, 0, 64, 512);
    ctx.save();
    ctx.translate(40, 470);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `italic 500 26px ${displayFont()}`;
    ctx.fillText("Your story", 0, 0);
    ctx.restore();
  });
  track(spineArt.tex);
  const pubSpine = track(new THREE.MeshStandardMaterial({ map: spineArt.tex, roughness: 0.6, emissive: PALETTE.olive, emissiveIntensity: 0 }));
  const pubFace = track(new THREE.MeshStandardMaterial({ map: writing.tex, roughness: 0.9 }));
  const pubBack = track(new THREE.MeshStandardMaterial({ color: PALETTE.olive, roughness: 0.6 }));
  const published = new THREE.Mesh(track(new THREE.BoxGeometry(1, 1, 1)), [pubFace, pubBack, pagesMat, pagesMat, pubSpine, pagesMat]);
  published.castShadow = shadows;
  scene.add(published);

  /* ------------------------------------------------ floating paper */
  const paperCount = opts.lowPower ? 7 : 16;
  const paperGeo = track(new THREE.PlaneGeometry(0.32, 0.44));
  const paperMat = track(new THREE.MeshStandardMaterial({ color: "#FBF8F3", roughness: 0.9, side: THREE.DoubleSide }));
  const prand = rng(3);
  const papers = Array.from({ length: paperCount }, () => {
    const m = new THREE.Mesh(paperGeo, paperMat);
    m.castShadow = shadows;
    scene.add(m);
    return {
      m,
      base: new THREE.Vector3((prand() - 0.5) * 12, (prand() - 0.3) * 5, -2 + prand() * 6),
      speed: 0.2 + prand() * 0.3,
      phase: prand() * Math.PI * 2,
    };
  });

  /* ------------------------------------------------ camera path */
  // oy: vertical frame shift on phones (+ lifts the subject above the copy card, - drops it below the headline).
  type Key = { p: number; pos: [number, number, number]; look: [number, number, number]; oy?: number; fixed?: boolean };
  const keys = (): Key[] => {
    const hx = narrow ? 0 : -2.5; // desktop: the shelf sits right of the headline
    const ly = 0.35;
    const k: Key[] = [
      { p: 0, pos: [hx, 0.6, 10.2], look: [hx, ly, 0], oy: -0.2 },
      { p: 0.75, pos: [hx + 0.4, 0.5, 9.4], look: [hx + 0.3, ly - 0.05, 0], oy: -0.12 },
      { p: 1.0, pos: narrow ? [0, 0.6, 7.2] : [-3.5, 0.55, 8.2], look: narrow ? [0, 1.0, 0] : [-3.3, 0.25, 0] },
      { p: 1.8, pos: narrow ? [0.1, 0.5, 6.8] : [-3.1, 0.5, 7.7], look: narrow ? [0.1, 0.95, 0] : [-3.0, 0.25, 0] },
    ];
    // While the Rooms trail plays the canvas is hidden; the camera simply drifts up after the books.
    k.push({ p: 2.12, pos: narrow ? [0.1, 2.4, 8.5] : [-2.6, 2.4, 9.5], look: narrow ? [0.1, 4.0, -2] : [-2.4, 4.0, -2] });
    k.push(
      { p: 3.0, pos: [narrow ? 0 : -0.7, 1.9, 4.9], look: [narrow ? 0 : -0.55, narrow ? -0.6 : -0.9, NB_POS.z] },
      { p: 3.75, pos: [narrow ? 0.2 : 0, 1.55, 4.3], look: [narrow ? 0.2 : 0.05, narrow ? -0.65 : -1.0, NB_POS.z] },
      { p: 4.25, pos: [hx + 1.2, 0.45, 8.2], look: [hx + 1.4, ly, 0], oy: narrow ? -0.12 : undefined },
      // Phones: the 05 card sits at the top, so the shelf settles centred (a touch right) in the space below it,
      // right where the footer arrives.
      { p: 5.0, pos: narrow ? [-0.12, 0.55, 9.6] : [hx + 0.2, 0.55, 9.6], look: narrow ? [-0.12, ly + 0.05, 0] : [hx + 0.2, ly + 0.05, 0], oy: narrow ? -0.17 : undefined },
    );
    return k;
  };
  let path = keys();
  let oy = 0;
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const camAt = (p: number, pos: THREE.Vector3, look: THREE.Vector3) => {
    let i = 0;
    while (i < path.length - 2 && p > path[i + 1].p) i++;
    const a = path[i];
    const b = path[i + 1];
    const t = easeInOut(span(p, a.p, b.p));
    pos.fromArray(a.pos).lerp(vA.fromArray(b.pos), t);
    look.fromArray(a.look).lerp(vB.fromArray(b.look), t);
    // Phones: back the camera off along its view line so the 6-unit shelf fits a tall screen.
    const m = Math.max(1, 1.15 / aspect);
    oy = (a.oy ?? 0.2) + ((b.oy ?? 0.2) - (a.oy ?? 0.2)) * t;
    // Inside a room the camera must stay inside, whatever the screen shape.
    const inside = (a.fixed ? 1 - t : 0) + (b.fixed ? t : 0);
    const mm = 1 + (m - 1) * (1 - inside);
    if (mm > 1) pos.sub(look).multiplyScalar(mm).add(look);
  };

  /* ------------------------------------------------ poses */
  const tmpObj = new THREE.Object3D();
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();
  const eul = new THREE.Euler();
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const sA = new THREE.Vector3();
  const lift = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const ref = new THREE.Vector3();
  const refLook = new THREE.Vector3();
  const qFan = new THREE.Quaternion();

  /** Shelf pose of a book (with an optional lift as the shelf itself rises and sinks). */
  const shelfPose = (b: Book, sink: number, pos: THREE.Vector3, q: THREE.Quaternion) => {
    pos.copy(b.slot);
    pos.y -= sink;
    q.setFromEuler(eul.set(0, 0, b.tilt));
  };
  const roomPose = (b: Book, pos: THREE.Vector3, q: THREE.Quaternion) => skyPose(b, pos, q);
  const skyPose = (b: Book, pos: THREE.Vector3, q: THREE.Quaternion) => {
    pos.copy(b.sky);
    q.setFromEuler(eul.set(b.seed, b.seed * 0.5, b.seed * 0.3));
  };

  const ST = 0.6; // stagger strength
  const stagger = (p: number, start: number, dur: number, d: number) => clamp01(((p - start) / dur) * (1 + ST) - d * ST);

  /** Where a book is at P: shelf → room → sky → shelf, with an arc on each flight. Returns its scale. */
  const bp1 = new THREE.Vector3();
  const bp2 = new THREE.Vector3();
  const bq1 = new THREE.Quaternion();
  const bq2 = new THREE.Quaternion();
  const bookPose = (b: Book, p: number, time: number, sink: number, pos: THREE.Vector3, q: THREE.Quaternion) => {
    let k: number;
    let roomness: number;
    if (p < 2.6) {
      k = easeInOut(stagger(p, 1.78, 0.42, b.delay));
      shelfPose(b, sink, bp1, bq1);
      roomPose(b, bp2, bq2);
      roomness = k;
    } else if (p < 3.6) {
      k = easeInOut(stagger(p, 2.72, 0.35, b.delay));
      roomPose(b, bp1, bq1);
      skyPose(b, bp2, bq2);
      roomness = 1 - k;
    } else {
      k = easeOut(stagger(p, 3.88, 0.42, b.delay));
      skyPose(b, bp1, bq1);
      shelfPose(b, sink, bp2, bq2);
      roomness = 0;
    }
    pos.copy(bp1).lerp(bp2, k);
    if (p < 2.6) pos.y += Math.sin(Math.PI * k) * 1.4;
    q.copy(bq1).slerp(bq2, k);
    return 1 + (ROOM_SCALE - 1) * roomness;
  };

  /* ------------------------------------------------ frame */
  let target = 0;
  let shown = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const camQ = new THREE.Quaternion();
  let pageKey = "";
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hover = new Float32Array(books.length);
  let pointerSeen = false;
  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    // Reduced motion: nothing drifts on its own; only scrolling moves the loft.
    const time = opts.still ? 0 : clock.elapsedTime;
    shown = target; // already eased by the page, once, for both the world and the type
    const p = shown;
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);

    if (p > 2.13 && p < 2.82) return; // canvas is faded out for the Rooms trail

    camAt(p, camPos, camLook);
    camPos.x += pointer.sx * 0.35;
    camPos.y += pointer.sy * 0.2;
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    if (narrow) camera.setViewOffset(vw, vh, 0, oy * vh, vw, vh);
    lamp.position.set(camLook.x + 1.2, camLook.y + 6.5, camLook.z + 4.5);
    lamp.target.position.copy(camLook);

    // Shelf leaves after its books (1.95 → 2.3) and returns before they land (3.85 → 4.2).
    const shelfSink = p < 3 ? easeInOut(span(p, 1.95, 2.3)) * 4.6 : (1 - easeInOut(span(p, 3.8, 4.15))) * 4.6;
    shelf.position.y = -shelfSink;
    shelf.visible = shelfSink < 4.5;
    // Books still standing on the shelf move with it; ones in flight ignore it.
    const bookSink = p < 3 ? 0 : shelfSink;

    // Hover: only while the shelf is the subject (opening and finale), only with a mouse.
    let hovered = -1;
    if (!narrow && pointerSeen && (p < 0.85 || p > 4.35)) {
      raycaster.setFromCamera(ndc.set(pointer.x, pointer.y), camera);
      const hit = raycaster.intersectObject(coverInst, false)[0];
      if (hit?.instanceId !== undefined && books[hit.instanceId].tilt === 0) hovered = hit.instanceId;
    }
    books.forEach((b, i) => {
      const sc = bookPose(b, p, time, bookSink, pA, qA);
      hover[i] += ((i === hovered ? 1 : 0) - hover[i]) * Math.min(1, dt * (i === hovered ? 10 : 6));
      if (hover[i] > 0.001) {
        // Slid straight out toward the reader, so it never cuts into the books beside it.
        pA.z += hover[i] * 0.3;
      }
      tmpObj.position.copy(pA);
      tmpObj.quaternion.copy(qA);
      tmpObj.scale.copy(b.size).multiplyScalar(sc);
      tmpObj.updateMatrix();
      coverInst.setMatrixAt(i, tmpObj.matrix);
      pagesInst.setMatrixAt(i, tmpObj.matrix);
    });
    coverInst.instanceMatrix.needsUpdate = true;
    pagesInst.instanceMatrix.needsUpdate = true;

    // Featured stories: pulled from the shelf, turned to show their covers beside the previews.
    camAt(1.8, ref, refLook);
    // Camera basis at the moment of presentation (-z looks at the shelf, +z faces the viewer).
    camQ.setFromRotationMatrix(basis.lookAt(ref, refLook, camera.up));
    const dist = 3.4;
    const halfH = dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const halfW = halfH * aspect;
    const presentScale = Math.min((halfH * (narrow ? 0.62 : 0.95)) / 1.1, (halfW * (narrow ? 0.56 : 0.42)) / 0.7);
    featured.forEach((b, f) => {
      const mesh = covers[f];
      const [a0, a1] = featuredWindow(f);
      const k = span(p, a0, a1);
      const pull = easeOut(span(k, 0, 0.35));
      const fly = easeInOut(span(k, 0.25, 1));
      // Present spot in the camera's frame.
      const fx = narrow ? (f - 1) * 0.62 : 0.18 + f * 0.3;
      const fy = narrow ? 0.12 : 0.04 - f * 0.04;
      sA.set(fx * halfW, fy * halfH, -dist + f * 0.25);
      pB.copy(sA).applyQuaternion(camQ).add(ref);
      qB.copy(camQ).multiply(qFan.setFromEuler(eul.set(0, -Math.PI / 2 + 0.28 - f * 0.12, (1 - f) * 0.04)));

      if (p < 1.8) {
        shelfPose(b, 0, pA, qA);
        pA.z += pull * 0.75;
        mesh.position.copy(pA).lerp(pB, fly);
        mesh.position.y += Math.sin(Math.PI * fly) * 0.4;
        mesh.quaternion.copy(qA).slerp(qB, fly);
        const s = 1 + (presentScale - 1) * fly;
        mesh.scale.set(b.size.x * s, b.size.y * s, b.size.z * s);
      } else {
        // Hand the story back to the swarm: from its presented spot into its Room.
        const lead = easeInOut(stagger(p, 1.8, 0.4, 0.2 + f * 0.15));
        const sc = bookPose(b, p, time, bookSink, pA, qA);
        if (p < 2.6 && lead < 1) {
          roomPose(b, lift, qA);
          mesh.position.copy(pB).lerp(lift, lead);
          mesh.quaternion.copy(qB).slerp(qA, lead);
          const s = presentScale + (ROOM_SCALE - presentScale) * lead;
          mesh.scale.set(b.size.x * s, b.size.y * s, b.size.z * s);
        } else {
          mesh.position.copy(pA);
          mesh.quaternion.copy(qA);
          mesh.scale.copy(b.size).multiplyScalar(sc);
        }
      }
    });

    // Notebook: rises, opens, gets written in, then sinks once its page has become a book.
    const nb = notebookBeats(p);
    const nbIn = easeOut(span(p, 2.8, 3.05)) * (1 - easeInOut(span(p, 3.9, 4.15)));
    notebook.visible = nbIn > 0.001;
    if (notebook.visible) {
      notebook.position.copy(NB_POS);
      notebook.position.y += (nbIn - 1) * 3.2;
      notebook.rotation.set(NB_TILT + (1 - nbIn) * 0.5, 0, (1 - nbIn) * 0.15);
      bendLeaf(coverGeoLeaf, NB.w + 0.04, nb.cover, 0.075, 0.058);
      bendLeaf(leafGeo, NB.w - 0.04, nb.leaf, 0.068, 0.066);
      leaf.visible = nb.cover > 0.5;
      const st: PageState = {
        chars: Math.round(nb.title * DRAFT.title.length),
        body: Math.round(nb.body * 28) / 28,
        stamp: Math.round(nb.stamp * 12) / 12,
      };
      const key = `${st.chars}|${st.body}|${st.stamp}`;
      if (key !== pageKey) {
        pageKey = key;
        drawWritingPage(writing.ctx, st);
        writing.tex.needsUpdate = true;
      }
    }

    // The finished page lifts off the notebook, folds into a book and is shelved in the gap.
    const pubK = easeInOut(span(p, 3.8, 4.4));
    rightPage.visible = pubK <= 0;
    published.visible = notebook.visible ? pubK > 0 : p > 3.8;
    if (published.visible) {
      notebook.updateMatrixWorld();
      pA.set(NB.w / 2, 0, 0.08).applyMatrix4(notebook.matrixWorld);
      qA.setFromRotationMatrix(notebook.matrixWorld).multiply(qB.setFromEuler(eul.set(0, -Math.PI / 2, 0)));
      pB.set(GAP.x, ROW_BASE[GAP.row] + GAP.h / 2 - shelfSink, 0);
      qB.identity();
      published.position.copy(pA).lerp(pB, pubK);
      published.position.y += Math.sin(Math.PI * pubK) * 1.6;
      published.position.z += Math.sin(Math.PI * pubK) * 1.2;
      published.quaternion.copy(qA).slerp(qB, pubK);
      const fold = easeOut(span(pubK, 0, 0.5));
      published.scale.set(0.01 + (GAP.w - 0.01) * fold, NB.h + (GAP.h - NB.h) * pubK, NB.w - 0.04 + (GAP.d - NB.w + 0.04) * pubK);
      pubSpine.emissiveIntensity = span(p, 4.3, 4.6) * (0.25 + 0.12 * Math.sin(time * 2));
    }

    // Loose pages drifting through the loft, always around wherever the camera is looking.
    // Only in the opening and around the notebook; elsewhere they would clutter the subject.
    const paperAmt = Math.max(1 - span(p, 0.55, 0.85), span(p, 2.95, 3.15) * (1 - span(p, 3.75, 3.95)));
    papers.forEach((pp, i) => {
      pp.m.visible = paperAmt > 0.01;
      if (!pp.m.visible) return;
      pp.m.scale.setScalar(paperAmt);
      const t = time * pp.speed + pp.phase;
      pp.m.position.set(camLook.x + pp.base.x + Math.sin(t) * 0.4, camLook.y + pp.base.y + Math.sin(t * 0.7) * 0.3, camLook.z + pp.base.z);
      pp.m.rotation.set(Math.sin(t * 0.8) * 0.6, t * 0.5 + i, Math.cos(t * 0.6) * 0.4);
    });

    renderer.render(scene, camera);
  }

  /* ------------------------------------------------ loop & lifecycle */
  let raf = 0;
  let running = false;
  let inView = true;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    frame();
  };
  const sync = () => {
    const want = inView && document.visibilityState === "visible";
    if (want && !running) {
      running = true;
      clock.getDelta();
      raf = requestAnimationFrame(loop);
    } else if (!want && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    sync();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", sync);

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    vw = w;
    vh = h;
    aspect = w / h;
    narrow = aspect < 0.9;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const m = Math.max(1, 1.15 / aspect);
    if (!narrow) camera.clearViewOffset();
    (scene.fog as THREE.Fog).near = 12 * m;
    (scene.fog as THREE.Fog).far = 34 * m;
    path = keys();
  }
  resize();
  sync();

  return {
    setProgress(p) {
      target = p;
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
      pointerSeen = true;
    },
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      disposables.forEach((d) => d.dispose());
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      coverInst.dispose();
      pagesInst.dispose();
      renderer.dispose();
    },
  };
}
