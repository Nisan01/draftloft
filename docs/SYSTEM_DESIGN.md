# Draft Loft — System Design

How the code is organised and how the pieces talk to each other. Read this before changing structure.
For *what* the product is, see [PRD.md](PRD.md). For *how it should look and move*, see
[DESIGN_GUIDELINES.md](DESIGN_GUIDELINES.md). For *what is done and what isn't*, see
[DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

---

## 1. Stack (as actually installed)

| Layer | Technology | Notes |
| --- | --- | --- |
| Framework | Next.js 16.2 (App Router, Turbopack) | `proxy.ts` replaces `middleware.ts` in Next 16 |
| UI | React 19.2, TypeScript | |
| Styling | Tailwind CSS 4 + plain CSS | App routes use Tailwind; the landing page uses scoped CSS files |
| 3D | `three` 0.170 (plain Three.js) | **No React Three Fiber.** The world is imperative, loaded on demand |
| Animation | `gsap` 3.15 (+ ScrollTrigger, SplitText, CustomEase), `@gsap/react` | **No Framer Motion.** Hovers are CSS |
| Smooth scroll | `lenis` | Driven by GSAP's ticker; the only scroll system |
| Database (target) | Neon Postgres + Drizzle ORM | Only a starter `users` table exists |
| Auth (target) | NextAuth | `auth.ts` is a stub returning `null` |
| Fonts | Fraunces (variable, local in `app/fonts/`), Geist, Geist Mono | Exposed as CSS vars `--font-fraunces`, `--font-geist-*` |

Do not add React Three Fiber, Framer Motion or another scroll library without a strong reason; the
project rule is one animation system (GSAP) and one scroll system (Lenis).

---

## 2. Repository map

```
app/                      Next.js routes (App Router)
  page.tsx                Home → <DraftloftLanding />
  layout.tsx              Fonts, ThemeProvider, globals.css
  globals.css             App-wide tokens (--background, --accent…), .cta button styles
  feed/ articles/[slug]/  Reading
  write/ editor/          Writing
  tags/ tags/[slug]/      Topics ("Rooms" on the landing page link here)
  dashboard/ admin/       Writer and admin areas (UI scaffolds)
  login/ signup/ onboarding/
  actions/                Server actions (articles, auth, comments, engagement, moderation…)
  api/                    auth/[...nextauth] (stub), search, uploadthing
  _reader/ _writer/ _auth/  Private UI used by those routes (underscore = not a route)

components/
  landing/                The landing page (see §3)
  site/                   Header, footer, mobile nav, arrow icon (used by the landing page)
  theme/                  ThemeProvider + PaletteSwitcher (reading modes)
  ui/                     Small shared primitives (button, badge, card…)

lib/
  auth/                   Session + role helpers (rank: reader < writer < admin)
  db/                     Drizzle client, queries/, schema re-export
  theme/palettes.ts       The six reading palettes (single source of truth)
  utils/                  mock-data.ts (sample content), slug, sanitize, reading-time
  validations/            Input validation helpers

types/                    Shared TS types (article, user, theme…)
utils/db/schema/          Actual Drizzle schema file (drizzle.config.ts points here)
public/rooms/             Self-hosted Room photos used by the landing page
docs/                     PRODUCT, PRD, SYSTEM_DESIGN, DESIGN_GUIDELINES, DEVELOPMENT_STATUS, SKILLS
```

---

## 3. The landing page

The landing page is the most complex part of the codebase. It is **one continuous scroll journey**
in five scenes:

**Bookshelf → Discover (stories) → Rooms → Notebook (write) → Bookshelf (call to action)**

### 3.1 Files

```
components/landing/
  draftloft-landing.tsx     Orchestrator: mode choice, Lenis, the one ScrollTrigger, P easing
  landing.css               Older shared landing styles (nav, cta, footer base) — still loaded
  gl/util.ts                supportsWebGL() — no three import, safe to call early
  selected-work.tsx         Source of SPREADS (story data reused by content.ts)
  cinematic/
    journey.ts              The P axis: scroll units, windows, beats (pure functions)
    content.ts              All copy/data: STORIES, ROOMS, ROOM_IMAGES, READING_MODES, DRAFT
    scenes.tsx              The five scenes as semantic, readable DOM
    room-icons.tsx          SVG "3D" icons that perch on Room photos
    choreography.ts         DOM/typography timelines, seeked by P (no ScrollTriggers)
    world.ts                Three.js world: shelf, books, notebook, published book
    cinematic.css           All styles for the journey (scoped under .landing)
```

Legacy files `story.tsx`, `works.tsx`, `motion.ts`, `hero-stencil.ts`, `gl/book-scene.ts`,
`gl/page-art.ts`, `scenes.css` belong to the previous landing page and are **not imported** any more.

### 3.2 The single source of truth: P

Everything on the landing page is a pure function of one number, **P ∈ [0, 5]**.

```
scroll position ──(one ScrollTrigger on .journey)──▶ progress 0..1
        └─ toP(): walk UNIT_VH weights ─▶ target P
                     └─ per-frame exponential ease (gsap.ticker) ─▶ P
                              ├─▶ choreography.drive(P)   (DOM + typography)
                              ├─▶ world.setProgress(P)    (Three.js)
                              └─▶ canvas opacity          (fades out for Rooms)
```

- Integer `k` = scene `k+1` has fully arrived; the end of each unit morphs into the next scene.
- Because nothing keeps its own animation state, **scrolling backwards replays exactly in reverse**.
- Scroll length per scene lives in `journey.ts` (`UNIT_VH`, `UNIT_VH_NARROW`). Changing a weight
  stretches that scene; the P values inside it stay the same.

### 3.3 Timeline on the P axis

| P | Scene | DOM (choreography.ts) | 3D (world.ts) |
| --- | --- | --- | --- |
| 0 → 0.9 | 01 Hero | Headline lines drift apart, gain weight, exit | Wide shelf, floating paper, hover pulls books |
| 0.8 → 1.97 | 02 Discover | Title mask-in; one reading-mode card per landed book | 3 featured books pull out and turn to show covers (`featuredWindow(f)`) |
| 1.78 → 2.2 | (transition) | | All books lift off into the "sky", shelf sinks |
| 1.9 → 2.95 | 03 Rooms | Room list + photo gallery, icons, per-Room entrances | **Canvas faded out and not rendered** (2.13–2.82) |
| 2.85 → 3.97 | 04 Write | Steps + status chip follow `notebookBeats(P)` | Notebook rises, cover opens, page turns, title types, stamp |
| 3.8 → 4.4 | (transition) | | Page becomes a book and flies into the shelf gap |
| 3.95 → 5 | 05 Final | Final headline + CTAs | Shelf returns, "Your story" spine glows |

Rooms are visited at `ROOMS_START + i * ROOM_STEP` (2.15 + i·0.13). The list highlight
(`activeRoom`), the gallery entrance and the icons all use that same formula.

### 3.4 choreography.ts

- One **paused** GSAP timeline per scene, laid out **directly on the P axis** (a tween at position
  1.2 happens at P = 1.2). `drive(P)` just calls `tl.seek(P)`.
- Scene layers get `.is-live` / `inert` from `WINDOWS`, so hidden layers are not focusable.
- Text splitting uses GSAP `SplitText` (hero: chars; other headings: words with line masks).
- State that is discrete (active Room, writing step, status text) is set by class toggles in `drive()`.
- Rule: start values are explicit (`fromTo`); tweens that could capture mid-intro values use
  `immediateRender: false`.

### 3.5 world.ts

- Plain Three.js. Created lazily: `import("./cinematic/world")` after fonts are ready (canvas
  textures use Fraunces).
- **No animation state.** Every pose is computed from P (+ a slow clock for ambient drift; the clock
  is frozen under reduced motion).
- Books: two `InstancedMesh`es (cover + page block) → 2 draw calls for ~150 books. Featured
  books and the published book are separate meshes with canvas-texture covers.
- Book life cycle in `bookPose()`: shelf → sky (during Rooms) → shelf, staggered by `delay`.
- Notebook leaves bend on the CPU (`bendLeaf`), the written page is a canvas redrawn only when
  its quantised state changes.
- Camera follows keyframes (`keys()`); on phones it backs off (`m = 1.15 / aspect`) and uses
  `setViewOffset` (`oy`) so the subject sits above/below the text card. Keys marked `fixed` skip
  the back-off.
- Hover (mouse only, opening/finale): raycast against the instanced covers, the hit book slides
  straight out on z. **Never rotate or lean books** — tilted boxes intersect neighbours and flicker.
- Perf: DPR capped (1.5 desktop / 1.25 phones), shadows off on phones, render loop paused when the
  canvas is off-screen or the tab is hidden, no allocations inside `frame()`.

### 3.6 Modes and fallbacks

Decided once in `draftloft-landing.tsx` via `gsap.matchMedia` (rebuilds on breakpoint change):

| Condition | Result |
| --- | --- |
| Normal | `.is-cine`: sticky viewport, WebGL, Lenis, intro animation |
| `prefers-reduced-motion` | Still `.is-cine` (scroll-linked only), **no** intro, **no** Lenis, ambient drift frozen |
| No WebGL, or `?motion=calm` | `.is-still`: the five scenes as a plain, complete page; CSS-drawn shelf |
| No JavaScript | Same as still (default CSS is the static layout) |

Windows with "Animation effects" off report `prefers-reduced-motion: reduce` — that is why a
developer machine can show fewer animations than expected.

### 3.7 Shared header/footer behaviour

- Header links: Explore `/explore`, Rooms `/rooms`, Account `/account`; CTA Start writing `/signup`.
- Logo clicks (header + footer) and the footer "Back to top" button are intercepted on the landing
  page and scroll to 0 through Lenis.
- While the mobile menu is open, Lenis is stopped (MutationObserver on the header class).

### 3.8 Recipes

- **Change copy or stories:** `cinematic/content.ts`.
- **Swap a Room photo:** replace `public/rooms/<slug>-<n>.jpg` (keep the name).
- **Add/rename a Room:** `ROOMS` + `ROOM_IMAGES` in `content.ts`, icons in `room-icons.tsx`,
  entrance in `ENTRANCES` (choreography.ts). Keep 5 Rooms or adjust `ROOM_STEP`.
- **Retime a scene:** change P positions in `choreography.ts` *and* the matching numbers in
  `world.ts` / `journey.ts`; keep the table in §3.3 up to date.
- **Reading modes:** come from `lib/theme/palettes.ts` — add a palette there and it appears on the
  landing page automatically.

---

## 4. Application (non-landing) architecture

- **Data:** pages currently read `lib/utils/mock-data.ts` or query helpers in `lib/db/queries/`.
  The real schema is still a starter `users` table (`utils/db/schema/schema.ts`).
- **Auth:** `auth.ts` exports `auth()` (returns `null`), `signIn`/`signOut` throw until NextAuth is
  installed. Roles and checks are ready in `lib/auth/roles.ts` (`hasRole`, `canModerate`).
- **Route protection:** `proxy.ts` matches `/admin`, `/dashboard`, `/write`, `/editor` but does not
  block yet.
- **Server actions:** `app/actions/*` hold the intended mutations (articles, comments, moderation…).
- **Reading modes:** `ThemeProvider` applies the palette saved in `localStorage`
  (`draftloft-palette`) as CSS variables on `<html>`; `PaletteSwitcher` changes it.
- **Reading preferences (Account page):** `ReadingMode` in `components/account/account-page.tsx`
  saves `{palette, size, font, texture}` to `localStorage` (`draftloft-reading`, plus
  `draftloft-palette`). Fonts and texture lists live in `lib/theme/reading-fonts.ts`
  (`READING_FONTS`, `READING_TEXTURES`, `readingFontVars`); texture CSS is `.tex[data-texture]`.
  To add a font: load it with `next/font/google` there and add an entry. To add a texture: add an
  entry and a `.tex[data-texture="id"]` rule. Not yet applied on the article reader (pending).
- **Other localStorage keys:** `draftloft-profile` (demo profile edits), `draftloft-room-tone`
  (temporary Room card colour picker).

## 5. Environment

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Drizzle / Neon (`npm run db:push`, `db:studio`) |

The landing page and mock-data routes run without any credentials. Never commit secrets; API keys
used for one-off tasks (e.g. downloading images) must not be written into the repo.

## 6. Verification checklist (before finishing any change)

1. `npx tsc --noEmit -p .`
2. `npx eslint components/landing components/site` (or the files you touched)
3. `npm run build` for larger changes
4. Look at the page in a browser at desktop and phone widths, scroll the whole journey both ways,
   and check the console. Try `?motion=calm` for the still layout.
