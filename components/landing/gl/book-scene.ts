import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { drawCover, drawEnd, drawLeft, drawRight, loadImage } from "./page-art";

/**
 * The notebook. A stiff cloth cover and three paper leaves on a spine.
 *
 * Each leaf is a strip of geometry bent along a circular arc whose curvature
 * follows the turn: φ(s) = θ + c·s, integrated in closed form, so the free edge
 * trails the spine while the page is in the air and lies flat again when it
 * lands. Gutter darkening, contact shadows and a key light are done in the
 * fragment shader. The scene draws only when `render()` is called by the
 * scrubbed timeline.
 */

export const LEAVES = 4; // cover + 3 leaves; the last leaf stays as the final right-hand page

const PW = 1 / 1.36; // page width; page height is 1
const EPS = 0.0045; // paper thickness between leaves
const BLOCK = 0.018; // height of the page block the right-hand leaves rest on

const vert = /* glsl */ `
  uniform float uTurn;   // 0 = lying on the right, 1 = turned onto the left
  uniform float uBend;   // how much the free edge trails, radians across the page
  uniform float uLift;   // stack offset for this leaf
  uniform float uWidth;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vS;
  void main() {
    vUv = uv;
    float PI = 3.14159265;
    float s = position.x;           // distance from the spine, 0..uWidth
    float theta = PI * uTurn;
    float c = -uBend * sin(PI * uTurn) / uWidth;
    float phi = theta + c * s;
    float x, z;
    if (abs(c) < 1e-4) { x = s * cos(theta); z = s * sin(theta); }
    else { x = (sin(phi) - sin(theta)) / c; z = (cos(theta) - cos(phi)) / c; }
    vNormal = vec3(-sin(phi), 0.0, cos(phi));
    vS = s / uWidth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(x, position.y, z + uLift, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uFrontMap;
  uniform sampler2D uBackMap;
  uniform float uShadeR;  // shadow from a leaf lifting off this page (front)
  uniform float uShadeL;  // shadow from a leaf landing on this page (back)
  uniform float uBoard;   // 1 for the cover board: no gutter curl
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vS;
  void main() {
    bool front = gl_FrontFacing;
    vec2 uv = front ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec3 col = front ? texture2D(uFrontMap, uv).rgb : texture2D(uBackMap, uv).rgb;
    // Inside the cover the cloth turns in around the board's outer edges.
    if (uBoard > 0.5 && !front) {
      float band = step(0.976, vUv.x) + step(vUv.y, 0.015) + step(0.985, vUv.y);
      col = mix(col, vec3(0.37, 0.41, 0.27), clamp(band, 0.0, 1.0));
    }
    vec3 n = normalize(front ? vNormal : -vNormal);
    // Lighting is done in a frame where the reader looks straight at the spread.
    vec3 L = normalize(vec3(-0.35, 0.55, 0.75));
    float diff = max(dot(n, L), 0.0);
    col *= (0.42 + 0.58 * diff) / (0.42 + 0.58 * 0.75);
    // Paper curves down into the gutter.
    float gutter = (1.0 - uBoard) * (0.26 * exp(-vS / 0.055) + 0.08 * exp(-vS / 0.22));
    col *= 1.0 - gutter;
    // Outer edge catches a little light.
    col += (1.0 - uBoard) * 0.025 * smoothstep(0.93, 1.0, vS);
    // Cast shadows from a turning leaf: deepest at the spine, spreading out as it lifts.
    float sh = front ? uShadeR : uShadeL;
    col *= 1.0 - sh * 0.42 * (1.0 - smoothstep(0.0, 1.0, vS));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function tex(c: HTMLCanvasElement, renderer: WebGLRenderer) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, "rgba(40,30,14,0.55)");
  g.addColorStop(0.55, "rgba(40,30,14,0.22)");
  g.addColorStop(1, "rgba(40,30,14,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export type BookState = {
  /** 0..1 per leaf. */
  turns: number[];
  /** 0 = arriving closed and tipped, 1 = settled open position. */
  settle: number;
};

export type Spread = Parameters<typeof drawLeft>[0] & { image: string };

export type BookScene = {
  render: (s: BookState) => void;
  resize: () => void;
  dispose: () => void;
};

export function createBookScene(canvas: HTMLCanvasElement, spreads: readonly Spread[]): BookScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 50);
  const disposables: Array<{ dispose: () => void }> = [];

  // Textures: front/back per leaf, in reading order.
  const faces: Array<[HTMLCanvasElement, HTMLCanvasElement]> = [
    [drawCover(), drawLeft(spreads[0])],
    [drawRight(spreads[0], null), drawLeft(spreads[1])],
    [drawRight(spreads[1], null), drawLeft(spreads[2])],
    [drawRight(spreads[2], null), drawEnd()],
  ];
  const maps = faces.map(([f, b]) => [tex(f, renderer), tex(b, renderer)] as [Texture, Texture]);
  maps.flat().forEach((t) => disposables.push(t));

  const book = new Group(); // tilted onto the desk
  const pivot = new Group(); // slides so the closed cover, then the open spread, is centred
  book.add(pivot);
  scene.add(book);

  const mats: ShaderMaterial[] = [];
  for (let i = 0; i < LEAVES; i++) {
    const board = i === 0;
    const w = board ? PW * 1.025 : PW;
    const h = board ? 1.03 : 1;
    const g = new PlaneGeometry(w, h, board ? 2 : 48, 1);
    g.translate(w / 2, 0, 0);
    const m = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      side: DoubleSide,
      uniforms: {
        uTurn: { value: 0 },
        uBend: { value: board ? 0 : 0.9 },
        uLift: { value: 0 },
        uWidth: { value: w },
        uFrontMap: { value: maps[i][0] },
        uBackMap: { value: maps[i][1] },
        uShadeR: { value: 0 },
        uShadeL: { value: 0 },
        uBoard: { value: board ? 1 : 0 },
      },
    });
    const mesh = new Mesh(g, m);
    mesh.renderOrder = 2 + i;
    pivot.add(mesh);
    mats.push(m);
    disposables.push(g, m);
  }

  // Back board and the page block beneath the leaves.
  const cloth = new Color("#5d6945");
  const backGeo = new BoxGeometry(PW * 1.025, 1.03, 0.012);
  backGeo.translate((PW * 1.025) / 2, 0, -0.008);
  const backMat = new MeshBasicMaterial({ color: cloth });
  const back = new Mesh(backGeo, backMat);
  const blockGeo = new BoxGeometry(PW * 0.995, 0.99, BLOCK);
  blockGeo.translate((PW * 0.995) / 2, 0, BLOCK / 2 - 0.002);
  const blockMat = new MeshBasicMaterial({ color: new Color("#e4dccb") });
  const block = new Mesh(blockGeo, blockMat);
  pivot.add(back, block);
  disposables.push(backGeo, backMat, blockGeo, blockMat);

  // Soft contact shadow on the desk.
  const shTex = shadowTexture();
  const shGeo = new PlaneGeometry(1, 1);
  const shMat = new MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
  const ground = new Mesh(shGeo, shMat);
  ground.position.z = -0.03;
  ground.renderOrder = 0;
  pivot.add(ground);
  disposables.push(shTex, shGeo, shMat);

  // Photos arrive later; repaint the right-hand pages when they do.
  let lastState: BookState = { turns: [0, 0, 0, 0], settle: 0 };
  let alive = true;
  spreads.forEach((s, i) => {
    loadImage(s.image).then((img) => {
      if (!alive || !img) return;
      const t = maps[i + 1][0] as CanvasTexture;
      t.image = drawRight(s, img);
      t.needsUpdate = true;
      draw(lastState);
    });
  });

  let dClosed = 4;
  let dOpen = 4;

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    const W = Math.max(1, r.width);
    const H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Fit the book into whichever side is tighter: the closed cover first, the open spread once it opens.
    const vfov = (camera.fov * Math.PI) / 180;
    const fit = (w: number, h: number) =>
      Math.max(h / 2 / Math.tan(vfov / 2), w / 2 / (Math.tan(vfov / 2) * camera.aspect));
    dClosed = fit(PW * 1.5, 1.34);
    dOpen = fit(PW * 2 * 1.24, 1.34);
    draw(lastState);
  }

  function draw(s: BookState) {
    lastState = s;
    const turns = s.turns;
    const n = LEAVES;
    // Stacking: unturned leaves pile on the right (leaf 0 on top), turned ones on the left (latest on top).
    for (let i = 0; i < n; i++) {
      const t = turns[i] ?? 0;
      const u = mats[i].uniforms;
      u.uTurn.value = t;
      const right = BLOCK + (n - i) * EPS;
      const left = (i + 1) * EPS;
      u.uLift.value = right + (left - right) * t + Math.sin(Math.PI * t) * 0.01;
      u.uShadeR.value = 0;
      u.uShadeL.value = 0;
    }
    // A leaf in the air shadows the page it uncovers and the page it is about to land on.
    for (let i = 0; i < n; i++) {
      const t = turns[i] ?? 0;
      if (t <= 0 || t >= 1) continue;
      const k = Math.sin(Math.PI * t);
      if (i + 1 < n) mats[i + 1].uniforms.uShadeR.value = Math.max(mats[i + 1].uniforms.uShadeR.value, k * (1 - t));
      if (i - 1 >= 0) mats[i - 1].uniforms.uShadeL.value = Math.max(mats[i - 1].uniforms.uShadeL.value, k * t);
    }

    // Closed: centre the cover. Open: centre the spine.
    const open = Math.min(1, turns[0] ?? 0);
    const e = s.settle;
    pivot.position.x = -(PW / 2) * (1 - open);
    // On tall screens the camera pulls back as the cover opens; on wide ones both distances match.
    const d = dClosed + (dOpen - dClosed) * open;
    camera.position.set(0, -d * 0.36, d * 0.93);
    camera.lookAt(0, 0.02, 0);
    camera.updateProjectionMatrix();
    book.rotation.set(-0.08 - 0.22 * (1 - e), 0, -0.04 * (1 - e));
    book.position.set(0, -0.06 * (1 - e), -0.12 * (1 - e));
    // The desk shadow widens with the spread.
    ground.scale.set(PW * (1.25 + 1.05 * open), 1.22, 1);
    ground.position.set(PW / 2 - (PW / 2) * open, -0.035, -0.03);
    renderer.render(scene, camera);
  }

  resize();

  return {
    render: draw,
    resize,
    dispose() {
      alive = false;
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
