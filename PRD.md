# Draftloft — Living PRD (Product Requirements Document)

> **AI HANDOFF — READ THIS FIRST**
> This file is the **single source of truth** for the current UI / color-refresh work. It is intentionally written so a fresh AI model (or a human) can pick up the work with no other context.
>
> **Read order:** this handoff note → §2 → §3 → §4 → §6.1 → §7 → §8. Only then open the code.
>
> **Update protocol (follow every time you work on this repo):**
> 1. Update §7 *Active work state* before you start and after you finish (what changed, what is next).
> 2. Tick task checkboxes in §6.1 as they complete. Never delete a task — mark it done or move it to a later phase.
> 3. Append a row to §1 *Change log* with the date, commit/branch, and a one-line summary. **Never rewrite history in this file.**
> 4. If a decision changes, do not silently edit §4. Add a new decision row that supersedes the old one and note the old ID as superseded.
> 5. If you discover a new bug/inconsistency, add it to §3.6 with a new `P` number rather than editing an existing finding.
>
> **Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked / needs owner decision · `~` = proposed, not yet confirmed by the product owner.

---

## 1. Change log

| Date | Author / agent | Commit or branch | Summary |
| --- | --- | --- | --- |
| 2026-11-26 | Initial analysis | baseline `3a9c765` | Created this living PRD; audited the color palette; scoped Phase 1 to the landing page. No UI code changed. |
| 2026-11-26 | Initial analysis | working tree | Fixed the stale `app-requirements.md` link in `README.md` to point at `PRD.md` (P9 / L9). |
| 2026-11-26 | Owner + agent | working tree | Owner confirmed olive as the single accent (supersedes D2 via D8). Audited finallap.com, birdtab.app, squarespace.com and the cloned `frontend-design` skill; added the premium redesign plan in §9 / Phase 1b. No UI code changed at this step. |
| 2026-11-26 | Agent | working tree | Implemented the redesign: local Fraunces display face, tokenized landing/header/footer, hero gradient veil + SplitText reveal, hairline categories, editorial dark rail, pinned "From the feed" shelf with Unsplash imagery, arrow CTAs + SVG logo. L0–L9 and R1–R9 complete; lint/build/Playwright QA pass. |
| 2026-11-26 | Owner + agent | working tree | Smoothing strengthened (ScrollSmoother `smooth: 2.2`, `smoothTouch: 0.6`) and the veil switched to GPU-composited transform drift. Added three floating hero objects (coffee cup, notebook, pen). Image-generation service returned `Invalid credential`, so the cutouts were rendered locally as alpha PNGs from SVG (`public/hero/`); replace with photoreal cutouts later if desired. |
| 2026-11-26 | Owner + agent | working tree | Reworked the hero objects into one GSAP master timeline: notebook anchors from lower-right, coffee drops from upper-left, pen clicks in last with `back.out(1.15)`, then the assembled cluster breathes as a group and parallaxes on scroll. Header is now transparent at the top and gains its token-driven surface background only after 40px of scroll via an `is-scrolled` class. |
| 2026-11-26 | Owner + agent | working tree | Swapped hero background to the owner's `public/Aged Torn Cream Paper Texture.png`, switched hero copy to dark ink/olive for the light ground, and added the owner's `public/red_pushpin_1.png` as a fourth object that drops in last with `bounce.out` and pins the notebook. Positions tuned at 1440/375px; lint + build pass. |
| 2026-11-26 | Agent | working tree | Diagnosed "no animation / no smooth scroll": the long-running `next dev` server had stale client chunks after repeated `next build` runs, so GSAP never hydrated. Restarted the dev server. Also replaced the all-or-nothing reduced-motion gate with tiered motion (`m = 0.12` when reduced): entrance fades and easing remain, with smaller offsets and a gentler smoother instead of no animation. Verified in-browser for both `no-preference` and `reduce`. |
| 2026-11-26 | Owner + agent | working tree | Slowed the hero choreography ~2x (total entrance ~5s), removed the font-loaded SplitText reveal that caused the headline to flash then vanish — the h1 now fades up once on the master timeline and stays visible. Shrank the pushpin (max 58px) and moved it to pin the notebook. Converted four owner-supplied paper photos into optimized WebP textures (`public/textures/`) and applied them subtly to the categories, reader, and feed sections. Dev server restarted after the build. |
| 2026-11-26 | Owner + agent | working tree | Visibility + motion pass. Hero copy is now locked to dark ink via `.hero-paper` (and the transparent header keeps dark nav) so nothing disappears in dark mode. Removed the header recede/return timelines — the header is always pinned. Hero text never hides (h1 0.5→1 at 0.15s, deck 0.55→1 at 0.55s). Section intros promoted to `<h2>`; the reader gained an olive wash, accent card border and chip so it is no longer colourless. Textures switched to `no-repeat`/`cover` (tiling seam gone). ScrollSmoother eased to `smooth: 1.6` / `smoothTouch: 0.4`; the feed shelf now scrubs directly with `force3D` and no `anticipatePin`/`will-change` (measured: 162 moving frames, 0 backward, max Δx 28px). |
| 2026-11-26 | Agent | working tree | Studied `kalemnotebook.framer.website` as a page-turn reference (sticky 900px stage in a 7380px track, 6 leaves of 440×600, `perspective: 2600px` with origin on the spine, `rotateY 0→-180°` per 800px of scroll, `cubic-bezier(≈0.55, 0, 0.1, 1)` settle). No Draftloft code changed; recorded as a candidate motion pattern only. |
| 2026-11-27 | Owner + agent | working tree | Added the **Selected work** notebook section (D13) between the reader demo and the dark rail: 4 leaves / 3 spreads, pinned 900px stage over a 2400px scrub, per-leaf perspective with the origin on the spine, CustomEase `bookTurn` (`M0,0 C0.55,0 0.1,1 1,1`), half-page drift while the cover settles, z-index swap at 90°, live `00 / 03` counter, keyboard-only link on the visible recto. Pages are cream in every theme; reduced motion renders a static 4×2 contact sheet. Hero folio updated to `01 / 06`. lint + tsc pass; verified light/dark, 1440 and 390, and that the feed shelf still pins correctly. |

---

## 2. Project context

### 2.1 Product

Draftloft is a free, distraction-free, Medium-style publishing platform for readers, writers, and admins. Editorial tone: **quiet, paper-like, no ads, no pricing wall**. Three roles: reader (default), writer (auto-upgraded after first publish), admin.

Current reality (important — do not assume production backend exists): a **Next.js front-end/product scaffold with sample/mock data**. Auth, database persistence, UploadThing, and the full Drizzle schema are stubs. UI work is safe to do; do not wait on backend.

### 2.2 Stack (exact versions from `package.json`)

| Layer | Tooling |
| --- | --- |
| Framework | Next.js `16.2.12` (App Router) |
| UI | React `19.2.4`, Tailwind CSS `4` (via `@tailwindcss/postcss`) |
| Motion | `gsap` `3.15.0`, `@gsap/react` `2.1.2` (ScrollTrigger, ScrollSmoother, useGSAP) |
| Types | TypeScript `5` |
| Lint | ESLint `9` + `eslint-config-next` `16.2.12` |
| Target integrations (not wired) | Neon Postgres, Drizzle ORM, NextAuth, UploadThing |

### 2.3 Relevant file map

| Path | Role | Color-relevant? |
| --- | --- | --- |
| `app/globals.css` | `@import "tailwindcss"`, `:root` tokens, OS dark-mode block, shared button classes, reduced-motion rule | **Yes — primary token source** |
| `lib/theme/palettes.ts` | 6 user-selectable palettes (`ink`, `sage`, `plum`, `amber`, `blue`, `contrast`) written as CSS vars | **Yes — runtime token override** |
| `types/theme.ts` | `PaletteName`, `PaletteDefinition` (`css: Record<string,string>` — already allows new token names) | Yes (type contract) |
| `components/theme/theme-provider.tsx` | On mount reads `localStorage["draftloft-palette"]`, falls back to `ink`, sets palette vars inline on `<html>` | **Yes — causes override/conflict** |
| `components/theme/palette-switcher.tsx` | Writes palette name to localStorage and reloads the page | Yes |
| `components/theme/palette-preview.tsx` | Server-rendered swatch preview | Yes |
| `app/layout.tsx` | Mounts `ThemeProvider` globally; Geist fonts (`--font-geist-sans`, `--font-geist-mono`) | Yes (provider mount) |
| `app/page.tsx` | Renders `<DraftloftLanding />` | Entry point |
| `components/landing/draftloft-landing.tsx` | **The whole landing page** (5 sections + GSAP timelines). All colors are hardcoded Tailwind arbitrary hex values | **Yes — main Phase 1 target** |
| `components/site/header.tsx` | Fixed header used **only by the landing page**; mixes arbitrary hex and `var(--…)` | **Yes — Phase 1 target** |
| `components/site/footer.tsx` | Dark footer used **only by the landing page**; hardcoded hex | **Yes — Phase 1 target** |
| `app/settings/appearance/page.tsx`, `app/_reader/reading-preferences.tsx` | Host the palette switcher | Indirect |
| `README.md` | Product overview. **Bug: it links to `app-requirements.md`, which has never existed in git.** PRD.md supersedes it for UI work. | Docs |
| `.github/workflows/ci.yml` | PR/push CI: `npm ci`, `npm run lint`, `npm run build`; pushes to `main` deploy to Vercel | Verification |

### 2.4 Verification commands (run before marking any task done)

```bash
npm run lint
npm run build
npm run dev        # http://localhost:3000 — visually check the landing page
```

Manual checks that CI cannot cover: switch palette in `/settings/appearance`, reload, confirm the landing page changes; test at 375px / 768px / 1440px; toggle OS dark mode; enable OS "reduce motion".

### 2.5 External dependencies / gotchas

- Landing imagery mixes local assets (`public/Aged Torn Cream Paper Texture.png`, `public/red_pushpin_1.png`, `public/hero/*.png`, `app/fonts/*.woff2`) with remote Unsplash URLs; visual QA of remote images depends on network.
- **Do not run `next build` while `next dev` is serving the same workspace** — it overwrites `.next` and leaves the dev server handing out stale client chunks, which silently disables GSAP hydration. Restart `npm run dev` after any build before visually checking animations.
- `ScrollSmoother` requires a wrapper + content pair; it is created inside `useGSAP(..., [])` and killed on unmount. Header background is animated by GSAP with hardcoded colors (see P5).
- `README.md` claims `app-requirements.md` exists — it does not. Treat this PRD as the authoritative requirements doc for frontend work.

---

## 3. Color palette audit (baseline `3a9c765`)

### 3.1 There are three competing sources of color

| # | Source | Mechanism | What it actually affects | Palette-aware? |
| --- | --- | --- | --- | --- |
| A | `app/globals.css` `:root` + `@media (prefers-color-scheme: dark)` | CSS custom properties | Generic pages (`/feed`, `/login`, dashboard, admin, writer, reader) that use `var(--…)` | Partly (OS dark mode) |
| B | `lib/theme/palettes.ts` + `theme-provider.tsx` | Inline styles on `<html>` set at mount from localStorage | Same `var(--…)` consumers — **overrides source A** | Yes |
| C | Landing page, header, footer | Hardcoded Tailwind arbitrary values like `bg-[#f7f4ea]`, `text-[#9a5739]` | Landing page only | **No — completely ignores A and B** |

**Root problem:** the most visible page in the product is the one page that cannot change palette.

### 3.2 Canonical tokens — `app/globals.css` (source A)

| Token | Light (`:root`) | Dark (OS media query) | Intended role |
| --- | --- | --- | --- |
| `--background` | `#f7f4ea` | `#101815` | Page background (warm paper) |
| `--foreground` | `#111916` | `#f7f4ea` | Primary text (ink) |
| `--surface` | `#fffdf5` | `#17211d` | Cards / inputs |
| `--surface-strong` | `#ece5d5` | `#223129` | Hover / nested surfaces |
| `--muted` | `#667061` | `#c3cab8` | Secondary text |
| `--border` | `#ded6c6` | `#344237` | Hairlines |
| `--accent` | `#52662f` | `#b7cf62` | Buttons, focus, kicker text |
| `--accent-foreground` | `#f8f4e8` | `#101815` | Text on `--accent` |
| `--primary` | `#111916` | `#f7f4ea` | **Declared but unused** (buttons use `--accent`) |
| `--secondary` | `#b7cf62` | `#b7cf62` | **Declared but unused** |

### 3.3 User-selectable palettes — `lib/theme/palettes.ts` (source B)

| Palette | bg | fg | surface | surface-strong | muted | border | accent | accent-fg | `muted/bg` | `accent-fg/accent` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: |
| Ink (default fallback) | `#fbfaf7` | `#171512` | `#ffffff` | `#f1eee7` | `#6f6a60` | `#ded8ca` | `#2f6f5e` | `#ffffff` | 5.15 | 5.91 |
| Sage | `#f7faf4` | `#172019` | `#ffffff` | `#e9f0e5` | `#637064` | `#d4ddcf` | `#477260` | `#ffffff` | 4.94 | 5.46 |
| Plum | `#fbf7fa` | `#211721` | `#ffffff` | `#f0e5ef` | `#756373` | `#dfd0dc` | `#7f4f74` | `#ffffff` | 5.22 | 6.42 |
| Amber | `#fff9ef` | `#21190c` | `#ffffff` | `#f6ebd6` | `#746854` | `#e7d8bd` | `#9a691f` | `#ffffff` | 5.21 | 4.76 |
| Blue | `#f4f8fb` | `#111c25` | `#ffffff` | `#e4edf4` | `#5f6e7a` | `#cedbe4` | `#356f9f` | `#ffffff` | 4.92 | 5.35 |
| High contrast | `#ffffff` | `#000000` | `#ffffff` | `#eeeeee` | `#333333` | `#111111` | `#005fcc` | `#ffffff` | 12.63 | 5.98 |

All six palettes pass WCAG AA (≥4.5:1) for the listed text pairs. **The palette definitions themselves are healthy** — the problem is adoption, not the values.

### 3.4 Landing page hardcoded palette (source C)

| Group | Hex values | Where used | Role |
| --- | --- | --- | --- |
| Paper / cream | `#f7f4ea`, `#fbfaf5`, `#fffdf7`, `#f8f4e8`, `#fbf7ef`, `#fffaf2`, `#f7efe2` | Hero-adjacent sections, reader demo, header, button text, img border | Light surfaces |
| Sand / warm accent | `#efe3d2`, `#cbb99e`, `#d6c7b1`, `#e4ddcc`, `#ebe4d5`, `#d8d1c2`, `#e3dccd`, `#ded6c6` | Hero bg, borders, image placeholder | Borders and hero tint |
| Ink / near-black | `#111916`, `#15120e`, `#241a15`, `#2a2119`, `#0b0d0c`, `#0b100e`, `#24332b` | Headings, buttons, dark sections, footer | Text + inverse surfaces |
| **Terracotta / rust** | `#9a5739` | Hero kicker, "Read the feed" link + hover, vertical rule, "Featured room" kicker | **Accent #1** |
| **Deep olive** | `#52662f`, `#5c6c36`, `#63713e`, `#687343`, `#71805c`, `#5b6256`, `#566052` | Section kickers, tag labels, step numbers, body text, gradient rule | **Accent #2 + muted** |
| **Lime / chartreuse** | `#d7ea87`, `#b7cf62`, `#ecf5c7` | Dark-section kicker, footer headings/grid/lines, logo mark | **Accent #3** |
| Neutral muted | `#5c5549`, `#6b5b49`, `#8f9c91`, `#c9d1c4`, `#f5f2e8` | Body copy, captions, footer legal, dark text | Secondary text |

Key hardcoded color literals in GSAP (not CSS): `#f7f4ea`, `rgba(255,250,242,0.94)`, `#d6c7b1` in `draftloft-landing.tsx` lines ~110, 162–164.

### 3.5 Contrast spot-check (WCAG 2.1, computed)

| Pair | Ratio | Verdict |
| --- | ---: | --- |
| `#9a5739` on `#efe3d2` (hero kicker, small uppercase text) | **4.37** | **FAIL AA normal text (needs 4.5)** — see P7 |
| `#9a5739` on `#f7f4ea` | 5.03 | Pass |
| `#5c5549` on `#f7f4ea` (hero body) | 6.69 | Pass |
| `#5b6256` on `#fbfaf5` | 6.04 | Pass |
| `#5c6c36` on `#f7f4ea` (kicker) | 5.22 | Pass |
| `#687343` on `#f8f4e8` (step number) | 4.63 | Pass (tight) |
| `#d7ea87` on `#0b0d0c` | 14.86 | Pass |
| `#8f9c91` on `#0b100e` (footer legal) | 6.70 | Pass |
| `#f8f4e8` on `#52662f` (accent button) | 5.79 | Pass |

### 3.6 Findings (bugs / inconsistencies)

| ID | Severity | Finding | Evidence | Impact |
| --- | --- | --- | --- | --- |
| **P1** | High | Landing page, header, and footer ignore the palette system entirely — all colors are hardcoded hex | `draftloft-landing.tsx`, `header.tsx`, `footer.tsx` | Palette switcher appears broken on the homepage; brand palette changes never reach the hero |
| **P2** | Medium | Three competing accent hues: terracotta `#9a5739`, deep olive `#52662f` family, lime `#d7ea87`/`#b7cf62` | §3.4 hero vs. process/footer | No single semantic accent; hero and footer feel like different products |
| **P3** | Medium | Default `:root` background `#f7f4ea` and accent `#52662f` differ from fallback palette `ink` (`#fbfaf7` / `#2f6f5e`). `ThemeProvider` always applies `ink` on mount | `globals.css` vs `palettes.ts` vs `theme-provider.tsx:10` | Flash of one palette, then another; two "defaults" |
| **P4** | Medium | OS `prefers-color-scheme: dark` block in `globals.css` is effectively dead: inline palette vars from `ThemeProvider` override it | `globals.css:16-29`, `theme-provider.tsx:11-13` | Dark mode cannot work for any visitor unless no palette is ever selected |
| **P5** | Medium | GSAP animates header colors using hardcoded hex, which fights the token/CSS layer and would overwrite any token-driven header color | `draftloft-landing.tsx:109-113, 160-167` | Tokenizing the header will not work until these tweens are updated |
| **P6** | Low | `--primary` and `--secondary` tokens are declared but never consumed; `.button-primary` uses `--accent` instead | `globals.css:12-13, 45-60` | Misleading token contract; dead config |
| **P7** | Medium | Hero kicker `#9a5739` on `#efe3d2` = 4.37:1, below AA for small text; `#687343` on light cards = 4.63:1 with little headroom | §3.5 | Accessibility risk |
| **P8** | Medium | `prefers-reduced-motion` CSS exists (`globals.css:133-141`) but GSAP `ScrollSmoother`/ScrollTriggers are created unconditionally | `draftloft-landing.tsx:78-243` | Reduced-motion users still get smooth-scroll/scrub motion; potential vestibular issue |
| **P9** | Low | `README.md:125` links to `app-requirements.md`, which has never existed in git | `git log --all -- app-requirements.md` | AI models/humans chasing a phantom requirements file |
| **P10** | Medium | Owner: "plenty of unnecessary bold titles." Four of five landing sections use `text-5xl/7xl font-black tracking-[-0.055em]` h2s, so every section shouts at the same volume | `draftloft-landing.tsx:315, 348, 387, 423` | No typographic hierarchy; the page feels busy despite the "quiet" brief |
| **P11** | Medium | Owner: "I didn't like the simple buttons." Hero and header CTAs are generic filled/underlined boxes; footer uses two more boxed variants | `draftloft-landing.tsx:267-278`, `header.tsx:40-45`, `footer.tsx:63-68` | CTAs feel templated rather than editorial/premium |
| **P12** | Medium | Owner: "I didn't like the latest rooms section." It is a third full grid of dark image cards with another `font-black` h2 and extra staggered rotation/scale motion | `draftloft-landing.tsx:414-460` | Section reads as repetition and adds motion noise at the end of the page |

---

## 4. Decisions

`status`: **locked** = implement as written · `~proposed` = recommended, needs owner confirmation before implementation.

| ID | Decision | Status | Rationale |
| --- | --- | --- | --- |
| D1 | CSS custom properties are the **only** color source of truth. No new hardcoded hex in components. Tailwind arbitrary hex in landing/header/footer will be replaced with `var(--token)` classes. | **locked** | Fixes P1 and makes palette switching work everywhere |
| D2 | Keep the warm editorial identity: paper background, near-black ink, **one primary accent = olive** (`--accent`), lime reserved as a decorative highlight on dark surfaces only, terracotta retired from accent roles. | `~proposed` | Resolves P2 while preserving the "quiet editorial" tone. Owner may instead choose terracotta as the accent — **ask before implementing** (see §8 Q1) |
| D3 | Extend each palette in `lib/theme/palettes.ts` with the extra landing tokens (`--hero-surface`, `--highlight`, `--inverse-bg`, `--inverse-fg`, `--inverse-border`, `--accent-soft`). `PaletteDefinition.css` is already `Record<string,string>` so no type change is needed. | `~proposed` | Makes dark sections and lime highlights palette-aware too; avoids a second token system |
| D4 | When no palette is explicitly saved, **do not force `ink`** in `ThemeProvider`; let `globals.css` `:root` + OS dark mode rule apply. Saved palettes remain explicit overrides. | `~proposed` | Fixes P3 + P4 together with a small, contained change |
| D5 | Delete unused `--primary`/`--secondary` tokens, or repurpose them as aliases with documented consumers. No new code may use them until a consumer exists. | `~proposed` | Fixes P6; deleting is preferred |
| D6 | GSAP color tweens in the landing page must read computed token values (or animate utility classes), never literal hex. Reduced motion must disable `ScrollSmoother` and scrub timelines. | **locked** | Fixes P5; required for D1 to actually work. (Reduced-motion handling is part of P8 — see Phase 1 task L6) |
| D7 | Phase 1 scope is **landing page + its header/footer only**. Other routes stay as-is until Phase 2+. | **locked** | Explicit owner instruction: "fixing the landing page first and others later" |
| D8 | **Olive is the single primary accent.** Terracotta is retired. **Supersedes D2** (which was only a recommendation). Lime stays a decorative highlight on dark surfaces only. | **locked** | Owner answered §8 Q1 with "go with olive" on 2026-11-26; L0 is resolved |
| D9 | Art direction anchor for the redesign: **Organic** (earth tones, humanist/variable serif display + one quiet sans, 16–32px radii, 1–3% grain, gentle 300–500ms easing) — chosen over the "safe" clean/Swiss route. Surface stays warm neutral/oat, **not** the cream range the anchor forbids. | `~proposed` | Premium editorial feel with olive/moss already in the palette; keeps the product's quiet identity while giving one bold typographic gesture |
| D10 | Replace the "Latest rooms" grid with a quieter editorial feed moment: one featured story + a horizontal scroll-scrubbed shelf, renamed **"From the feed"**. | `~proposed` | Addresses P12 and borrows the image-led, single-CTA rhythm of finallap / birdtab / Squarespace |
| D11 | Typographic hierarchy rule: **one** big display headline in the hero, at most one secondary bold moment (dark section); all other section headings become small serif lines or micro-labels. | `~proposed` | Addresses P10; gives the page a single focal point instead of five |
| D12 | CTAs become editorial: text + arrow with underline/arrow sweep on hover, olive hover-fill and a subtle GSAP magnetic pull; no generic boxed `.button-primary` on the landing page. | `~proposed` | Addresses P11; keeps shared button classes for the rest of the app (Phase 2+) |
| D13 | **Selected work** is a scroll-driven notebook: one pinned `100svh` stage, four leaves (cover + 3 spreads) over a 2400px scrub, `perspective` per leaf with the origin on the spine, `rotateY 0→-180°` on the measured `cubic-bezier(0.55, 0, 0.1, 1)` "snap-and-settle" curve. Pages stay a fixed cream artifact in every theme (same call as `.hero-paper`). Reduced motion gets a static 8-page contact sheet, **not** a scaled spin: a 180° page turn is navigation, not decoration. | **locked** | Owner asked for the Kalem Notebook page-turn section on 2026-11-27 (see §11) |

---

## 5. Target design system

### 5.1 Token contract

Existing 8 tokens keep their meaning (see §3.2). Proposed additions for landing coverage:

| Token | Baseline value (light) | Role | Palette-aware? |
| --- | --- | --- | --- |
| `--hero-surface` | `#efe3d2` | Hero section background | Yes (per D3) |
| `--accent-soft` | `#5c6c36` | Kicker / tag labels on light surfaces | Yes |
| `--highlight` | `#d7ea87` | Decorative text + grid lines **on dark surfaces only** | Yes |
| `--inverse-bg` | `#0b0d0c` | Dark section + footer background | Yes |
| `--inverse-fg` | `#f5f2e8` | Text on `--inverse-bg` | Yes |
| `--inverse-border` | `#24332b` | Hairlines on `--inverse-bg` | Yes |

Usage rules:
- **Do:** `className="bg-[var(--background)] text-[var(--foreground)]"`, borders `border-[var(--border)]`, buttons `.button-primary` / `.button-secondary`.
- **Do:** keep decorative gradients/rgba overlays only where a hex token cannot express alpha; prefer `color-mix()` or token + `/opacity` when possible.
- **Don't:** add any new `#RRGGBB` literal in `components/landing`, `components/site`, or GSAP tweens.
- **Don't:** use `--highlight` (lime) for body text on light backgrounds; it is dark-surface-only.
- **Don't:** use terracotta anywhere after D2 is confirmed.

### 5.2 Suggested baseline mapping (landing → tokens)

This is the concrete conversion table for Phase 1. **Do not start coding until D2 is confirmed** (the accent decision changes rows 3–6).

| Current hardcoded | Target token |
| --- | --- |
| `#f7f4ea` (page/section bg) | `var(--background)` |
| `#fbfaf5`, `#fffdf7` (nested sections) | `var(--surface)` / `var(--surface-strong)` per context |
| `#efe3d2` (hero bg) | `var(--hero-surface)` |
| `#111916`, `#15120e` (headings/ink buttons) | `var(--foreground)` |
| `#f8f4e8`, `#fbf7ef`, `#f5f2e8` (text on dark) | `var(--inverse-fg)` |
| `#9a5739`, `#5c6c36`, `#63713e`, `#687343` (kickers/tags) | `var(--accent-soft)` (after D2) |
| `#d7ea87`, `#b7cf62`, `#ecf5c7` (lime highlights) | `var(--highlight)` |
| `#0b0d0c`, `#0b100e` (dark sections/footer) | `var(--inverse-bg)` |
| `#24332b` (dark borders) | `var(--inverse-border)` |
| `#cbb99e`, `#d6c7b1`, `#e4ddcc`, `#ebe4d5`, `#d8d1c2`, `#ded6c6` (light borders) | `var(--border)` |
| `#5c5549`, `#5b6256`, `#566052`, `#6b5b49` (body/muted) | `var(--muted)` |
| `#ffffff` / `#0f172a` in `.button-on-dark` | `var(--inverse-fg)` / `var(--inverse-bg)` |

---

## 6. Roadmap

### Phase 1 — Landing page refresh (ACTIVE)

**Goal:** the landing page, its header, and its footer are fully token-driven, palette-aware, accessible, and motion-safe — with no visual regression in layout or copy.

**Files in scope (and only these):**
- `app/globals.css` (tokens, button classes, reduced-motion)
- `lib/theme/palettes.ts` (extend palettes per D3)
- `types/theme.ts` (only if a decision requires a type change)
- `components/theme/theme-provider.tsx` (D4)
- `components/landing/draftloft-landing.tsx` (colors + GSAP)
- `components/site/header.tsx`
- `components/site/footer.tsx`
- `PRD.md` (always)

**Out of scope for Phase 1:** feed, article reader, writer editor, dashboard, admin, auth pages, backend/auth/database work, image sourcing, copy rewrites, new dependencies.

**Tasks:**

- [x] **L0 — Confirm D2 accent direction with the owner** (§8 Q1). Resolved 2026-11-26: owner chose olive; recorded as D8.
- [x] **L1 — Extend the token contract.** Six tokens added to `:root` + dark media query in `globals.css` and to all six palettes in `lib/theme/palettes.ts`. Contrast checked: default `--accent-soft` `#485a28` on `--hero-surface` = 5.99:1; all six palette variants ≥6.4:1.
- [x] **L2 — Fix default/mode conflict (D4).** `ThemeProvider` now applies a palette only for a valid saved name; otherwise `:root` + OS dark mode stay in charge. Also dispatches `draftloft-palette-change` for future runtime refresh.
- [x] **L3 — Tokenize the landing page.** Landing rewritten with token classes; zero `#RRGGBB` literals in `components/landing`. Contrast fix via `--accent-soft` as above.
- [x] **L4 — Tokenize header and footer.** `header.tsx` / `footer.tsx` tokenized; dark-specific colors use `--inverse-*`.
- [x] **L5 — Update GSAP color usage (P5).** Header reveal/read `backgroundColor` and `borderBottomColor` from computed `--surface`, `--border`, `--hero-surface` at mount; no literal hex in GSAP.
- [x] **L6 — Reduced motion (P8).** `ScrollSmoother`, split text and all scrub/reveal timelines skipped behind `prefers-reduced-motion`; CSS block retained and extended to stop `veil-drift`.
- [x] **L7 — Clean up dead tokens (P6, D5).** `--primary` / `--secondary` removed; grep confirms no consumers.
- [x] **L8 — Verify.** `npm run lint` + `npm run build` pass; Playwright screenshots at 375 / 768 / 1440px; plum palette, OS dark mode, and reduced-motion (`prefers-reduced-motion: reduce`) checked — no hidden elements in reduced motion. Pinned feed shelf confirmed scrubbing horizontally (transform ≈ −431px → −832px).
- [x] **L9 — Docs.** Fixed the stale `app-requirements.md` link in `README.md` to point at `PRD.md` (P9). §7 and §1 of this file updated.

**Acceptance criteria for closing Phase 1:**
1. Zero hardcoded `#RRGGBB` literals remain in the three landing components (grep confirms; rgba overlays allowed where needed).
2. Choosing any of the six palettes on `/settings/appearance` changes the landing page hero, both dark sections, header, and footer after reload.
3. All text pairs in §3.5 that were failing now pass ≥4.5:1; no new pair falls below.
4. Reduced-motion mode shows all content with no smooth scroll and no hidden elements.
5. `npm run lint` and `npm run build` pass; visual layout matches the baseline at the three breakpoints.
6. This PRD's §7 says `Phase 1: done` and §1 has a closing change-log row.

### Phase 1b — Premium landing redesign (proposed, follows L1–L8)

Detailed rationale and section-by-section spec in **§9**. Tasks are additive to Phase 1; do not remove L1–L8.

- [x] **R1 — Approve art direction + open choices.** Owner chose local Fraunces, "From the feed" shelf, ScrollSmoother gated behind reduced motion, and WebGL parked (§8 Q5–Q8).
- [x] **R2 — Type system:** Fraunces Variable loaded via `next/font/local` (full-axis font files copied to `app/fonts/`), `.font-display` / `.micro-label` utilities added, `font-black` removed from all non-hero headings.
- [x] **R3 — Hero:** full-bleed Unsplash image + animated olive gradient veil + grain, oversized line-masked SplitText headline reveal, two editorial CTAs, minimal folio.
- [x] **R4 — Categories:** four dark cards replaced by a hairline index with numbered rows, hover image/gradient reveals, and a quiet serif intro.
- [x] **R5 — Reader demo:** article preview kept with quiet serif heading and parallax cover.
- [x] **R6 — How it works:** one bold display statement on tokenized dark surface, background image + veil, numbered staggered rail (no rotations).
- [x] **R7 — Feed section:** "Latest rooms" replaced by "From the feed" — scroll-scrubbed pinned shelf with 3 image-led cards; native horizontal scroll on mobile.
- [x] **R8 — CTA + SVG details:** editorial arrow CTAs with underline/mark sweep, inline SVG logo + arrow components with draw-on; no unicode glyph icons. Magnetic pull intentionally skipped (touch accessibility + reduced-motion simplicity).
- [x] **R9 — Motion QA:** master timelines via `useGSAP`, token-driven colors, reduced-motion static fallback, `ScrollTrigger.refresh()` after fonts; lint/build pass; Playwright checks at three breakpoints + palette + dark + reduced motion.

### Deferred phases (do not start without owner approval)

| Phase | Scope | Notes / known issues to carry forward |
| --- | --- | --- |
| 2 | Reader + article pages (`app/_reader/*`, `app/articles/[slug]/*`) | Already use `var(--…)`; check palette switching and reading preferences end-to-end |
| 3 | Writer + dashboard + admin (`app/_writer/*`, `app/dashboard/*`, `app/admin/*`) | Tokenized already; visual consistency pass with the new landing accent |
| 4 | Auth + onboarding + settings pages | Same token consistency pass |
| 5 | Docs / backend | Wire auth, DB, UploadThing; rewrite README status; delete/replace phantom `app-requirements.md` reference |

---

## 7. Active work state

> This is the **single most important section** for a continuing AI. Update it every session.

| Field | Current value |
| --- | --- |
| Active phase | **Phase 1: done** (landing refresh + premium redesign) |
| Active task | None — ready for Phase 2 (reader + article pages) on owner approval |
| Phase 1 progress | 10 / 10 core tasks (L0–L9), 9 / 9 redesign tasks (R1–R9) |
| Last updated | 2026-11-27 (added the Selected work notebook section: 4 leaves / 3 spreads, pinned 2400px scrub, spine-origin 3D, live counter, static contact sheet for reduced motion; lint + tsc + Playwright pass in light/dark, desktop/mobile) |
| Files modified this session | `README.md`, `PRD.md`, `app/globals.css`, `app/layout.tsx`, `app/fonts/*.woff2` (new), `public/hero/*.png` (new), `next.config.ts`, `lib/theme/palettes.ts`, `components/theme/theme-provider.tsx`, `components/landing/draftloft-landing.tsx`, `components/landing/selected-work.tsx` (new), `components/site/{header,footer,arrow-icon}.tsx`, `package.json` / `package-lock.json` |
| Blockers | None. Q2–Q4 and all Phase 2+ work still need owner approval. |
| Next action for the next agent | Await owner feedback on the notebook section. Phase 2 (reader + article pages) needs explicit owner approval. If the owner wants the leaves to be CMS-driven, replace the `spreads` array in `components/landing/selected-work.tsx` with feed data — keep `TURNS = spreads.length` and the leaf pairing (leaf *n* back = spread *n* left, leaf *n+1* front = spread *n* right). |
| Known-good baseline | `npm run lint` + `npm run build` pass after all edits; homepage 200 with all sections present. |
| Notes | Color contrast figures in §3.5 were computed directly from the hex values in code (WCAG 2.1 relative luminance). Hero float objects are locally rendered alpha PNGs from SVG (image generator returned `Invalid credential`); swap for photoreal cutouts later if desired. |

---

## 8. Open questions (owner decisions needed)

1. ~~**Q1 (blocks Phase 1):** which hue is the single primary accent — olive or terracotta?~~ **Resolved 2026-11-26:** owner chose **olive**; recorded as D8 (supersedes D2). Lime stays decorative-only.
2. **Q2:** should the OS dark mode remain supported after D4, or should the product become light-only with the six palettes? (Current code half-supports dark mode.)
3. **Q3:** should the six palettes be applied to the dark sections too (D3), or should dark sections stay a fixed brand-dark? (Recommended: yes, apply palettes.)
4. **Q4:** any hard requirement to keep the exact hero imagery/seed URLs? (Affects visual QA only, not color.)
5. **Q5 (blocks R2):** how to ship the Fraunces display face — local `next/font/local` (recommended), `next/font/google`, or system Georgia?
6. **Q6 (blocks R7):** replace "Latest rooms" with the "From the feed" shelf (recommended), delete the section, or keep it redesigned?
7. **Q7:** keep ScrollSmoother behind reduced-motion gating, or move to native scroll + pinned shelf?
8. **Q8:** add `three` for a WebGL gradient hero now, or park it (recommended)?

---

## 9. Premium landing redesign — modification plan (rev B)

> Status: **implemented** — owner approved all four choices (§8 Q5–Q8) and the §9 brief was built in Phase 1b. §6 Phase 1b holds the completed checkboxes. Nothing here changes routes outside the landing page.

### 9.1 Decisions needed from the owner (R1)

| Q | Question | Recommendation |
| --- | --- | --- |
| Q5 | How to ship the display face: `next/font/google` (Fraunces variable), a local `.woff2` via `next/font/local`, or keep the system Georgia stack? | **Local `next/font/local`** — deterministic CI/offline builds, still gives the variable serif. Google font is easiest but makes builds network-dependent. |
| Q6 | What replaces "Latest rooms" (P12)? | **"From the feed"**: one featured story + a horizontal scroll-scrubbed shelf. Alternative if you want the page shorter: delete the section and end on the dark CTA. |
| Q7 | Keep `ScrollSmoother`? | Keep it for the shelf/parallax but gate behind `prefers-reduced-motion`; if it still feels heavy, native scroll + pinned shelf is the simpler premium option. |
| Q8 | Add a `three` dependency for a WebGL gradient hero? | **No for Phase 1.** A CSS gradient veil + GSAP gives ~90% of the look at a fraction of the cost; `threejs-animation` patterns are parked for a later experiment (§9.6). |

### 9.2 What the reference sites teach us

Structure/copy was audited from the rendered page HTML; specific easing values are inferred and must be confirmed visually in a browser.

| Site | Borrow | Do not borrow |
| --- | --- | --- |
| finallap.com | One dominant headline; numbered `01/02/03` process rhythm; image-led split sections; one CTA per section; editorial restraint | Dense team/bio grids — off-brand for a publishing product |
| birdtab.app | Single bold hero statement + product "in context" visual; quiet benefit grid; `click to try` interactivity; huge whitespace | FAQ wall and review masonry — too much content for our homepage |
| squarespace.com | Full-bleed photographic hero with type over image; image-led card carousel; one stat row; clear section cadence | Repeated mega-headings and giant mega-menu density (this is P10 exactly) |

Common pattern: **one loud moment per screen**, images carry the middle of the page, and motion guides attention instead of decorating every card.

### 9.3 Art direction (frontend-design skill)

- **Anchor: Organic** — chosen deliberately over the safe "clean Swiss" route: earth tones, olive/moss accent, humanist/variable serif display, one quiet sans, 16–32px radii, 1–3% SVG grain, gentle 300–500ms easing. Surface stays warm neutral/oat; the anchor's forbidden cream range is avoided. D8's olive is the anchor's moss.
- **Differentiator ("the living page"):** an oversized serif headline that reveals line-by-line over a slowly drifting olive gradient veil, then a single scroll-scrubbed horizontal shelf of stories. One gesture, visible on first paint and again mid-scroll.
- **Content discipline:** every label names real product information; no fake telemetry, no `//`-prefixed filler kickers, no unicode glyph icons. Existing "128 posts"-style cards are sample data — keep them visibly editorial, not fabricated analytics. `Start writing` / `Read the feed` are standard copy, not themed rewrites.

### 9.4 Typography and hierarchy (kinetic-typography skill)

- **Pairing:** Fraunces Variable (display, `wght ~600–800`, `opsz` max, `SOFT/WONK` low for restraint) + Geist Sans (body/UI, already loaded in `app/layout.tsx`). One serif, one sans — no third family.
- **Scale:** hero `clamp(4rem, 9vw, 9rem)`, line-height 0.9, tracking `-0.04em`; section "quiet lines" `clamp(1.8rem, 3vw, 2.8rem)` serif regular; body `1rem–1.2rem`, line-height 1.6–1.8; micro-labels `0.7rem`, uppercase, tracking `0.18em`, olive.
- **Hierarchy fix (P10/D11):** only the hero gets the giant display; the dark "how it works" section may keep one secondary bold statement. Categories, reader demo and feed sections get short serif lines or just a micro-label + one sentence. Remove `font-black` from their `h2`s.
- **Split-text accessibility:** `aria-label` with the full headline on the container, `aria-hidden="true"` on split fragments; split only after `document.fonts.ready`.

### 9.5 Section-by-section plan

1. **Header** — transparent over hero, token-driven solid state on scroll; DL mark becomes an inline SVG with a draw-on stroke; logo wordmark keeps italic "loft"; CTA becomes an olive text link with an arrow (no box).
2. **Hero** — full-bleed image, olive gradient veil (animated, see §9.6), oversized Fraunces headline with masked line reveal, one micro-label kicker, one editorial CTA, and a thin folio/scroll cue. Remove the boxed `button-primary` and the "Featured room" caption block.
3. **Categories** — replace four dark image cards with a hairline index: numbered rows/columns, serif names at moderate size, tiny post counts; image revealed on hover with a gradient scrim. Short serif intro instead of `text-7xl font-black`.
4. **Reader demo** — keep the article preview (it demonstrates the product), quiet its heading, add a gentle cover parallax and clip reveal; remove the giant nested `font-black` headline.
5. **How it works** — keep ONE bold display statement on the tokenized dark surface; replace the four lifted/rotated cards with an editorial numbered rail (hairline connectors, staggered fade/rise only — no random rotations). Lime remains decorative on dark only.
6. **Feed (replaces "Latest rooms")** — "From the feed": one featured story with a large image, then a horizontal `ScrollTrigger` shelf of 2–3 secondary cards; single CTA to `/feed`. Works with native horizontal drag on mobile.
7. **Footer** — keep the dark token-driven block; remove the two boxed buttons in favor of text+arrow links; keep the grid but reduce the number of uppercase bold headings.

### 9.6 Motion plan (skill mapping)

| Skill | Use in Phase 1b |
| --- | --- |
| `gsap-web` | One master timeline per section inside `useGSAP`; ScrollTrigger `scrub` with `ease:"none"`; pin for the horizontal shelf; read GSAP colors from computed CSS vars and refresh on palette change (fixes P5); `ScrollTrigger.refresh()` after fonts/palette; `smoother.kill()` + context revert on unmount. |
| `kinetic-typography` | Hero line-mask reveal (line wrappers `overflow:hidden`, child `yPercent:100 → 0`), 60–100ms line stagger, ~600ms `cubic-bezier(0.16,1,0.3,1)`-equivalent ease; `aria-label`/`aria-hidden` as above. |
| `motion-background` | CSS layered radial gradients drifting via `background-position` on a 20s seamless loop, kept behind a scrim; reduced motion stops it; pause offscreen/hidden. No WebGL dependency. |
| `svg-animation` | Inline SVG DL mark and arrow icons with `stroke-dasharray`/`pathLength="1"` draw-on on hover/enter; static final state under reduced motion. |
| `javascript-animation` | Build a **standalone prototype** (`?t=N` seek harness, one master timeline, zero assets) for the hero + shelf motion; freeze at start/mid/end, screenshot, review fidelity and artifacts, then port to React. QA artifact only — not shipped in the app. |
| `threejs-animation` | **Parked (Q8).** If approved later: a single full-screen shader plane with fbm noise scrolled by wrapped time, `setPixelRatio(min(dpr,2))`, dispose geometry/material on unmount, reduced-motion static frame. Not in Phase 1 scope. |

Global motion rules: animate `transform`/`opacity`/`clip-path` only; `will-change` on pinned/scrubbed elements; `prefers-reduced-motion` disables ScrollSmoother, scrub timelines and split text — content is static and fully visible (fixes P8); no layout-thrashing animations.

### 9.7 Implementation order and verification

`R1 approval → L1 (tokens) → L2 (default/mode) → R2 (type) → R3 (hero) → R4 (categories) → R5 (reader) → R6 (dark section) → R7 (feed) → R8 (CTA/SVG) → L5/L6 (GSAP tokens + reduced motion) → R9 (QA)`. Token work must precede visual work because inline palette vars on `<html>` override stylesheet rules.

Verify: `npm run lint`, `npm run build`, standalone prototype screenshots at three timeline points, then browser checks for all six palettes, OS light/dark, reduced motion, and 375 / 768 / 1440px widths. Close Phase 1 only when §6 acceptance criteria and §9 changes both pass, and §7 says `Phase 1: done`.

### 9.8 Out of scope for Phase 1b

Feed/reader/writer/dashboard/admin routes, auth/DB/uploads, image sourcing, full copy rewrites, new runtime dependencies (including `three`), and any change to the six-palette definitions beyond adding the tokens from D3.

---

## 10. Appendix A — quick reference

**Commands:** `npm install` · `npm run dev` · `npm run lint` · `npm run build` · `npm run db:push` / `db:studio` (backend, not needed for Phase 1).

**Palette storage key:** `localStorage["draftloft-palette"]` — values must be one of `ink | sage | plum | amber | blue | contrast` (see `types/theme.ts`).

**Section order on the landing page:** hero (`#efe3d2`) → categories (`#f7f4ea`) → reader demo (`#fbfaf5`) → selected work notebook (themed `--background`) → how-it-works (dark `#0b0d0c`) → from the feed (`#f7f4ea`) → footer (dark `#0b100e`).

**GSAP ownership:** `draftloft-landing.tsx` owns ScrollSmoother + hero/categories/reader/process/feed timelines. `selected-work.tsx` owns its own pinned timeline and waits for `ScrollSmoother.get()` before creating it, so the pin is registered with `pinType: "transform"`. If you move the smoother elsewhere, keep that ordering.

**GSAP refs in `draftloft-landing.tsx`:** `wrapperRef`, `contentRef`, `secondSecRef`, `headerRef`, `fourthSecRef`, `processCardsRef`/`processCards`, `fifthSecRef`. Timelines: `section2Timeline` (header hide), `processTimeline` (staggered cards), `latestTimeline` (cards/media/copy/meta), plus one `ScrollTrigger.create` for header reveal.

**Never forget:** `ThemeProvider` writes inline styles on `<html>`, which beat any stylesheet rule. A token added only to `globals.css` will still be overridden if the palette sets the same key — keep both in sync.

---

## 11. Reference teardown: Kalem Notebook page turn

Measured in a real browser on 2026-11-26 (Playwright, 1440×900 and 390×844). Source: `https://kalemnotebook.framer.website/`.

### 11.1 What the reference does

| Layer | Measurement |
| --- | --- |
| Scroll | Native, `scroll-behavior: auto`, no Lenis, no scroll-snap, `scrollHeight` 8525px |
| Stage | 7380px track with a 1440×900 `position: sticky` child |
| Leaves | 6 × 440×600, laid out in a 2640px flex row, each `translateX(-440·i)` so all six share one rect |
| 3D | `perspective: 2600px`, `perspective-origin: 0px 300px`, hinge `transform-origin: 0px 300px`, faces `backface-visibility: hidden` |
| Turn | One leaf per ~800px, `rotateY 0 → -180°`, sequential, no gaps |
| Curve | 70% of the rotation done at the halfway mark (see 11.2) |
| Drift | The book slides right 220px (half a page) over the first ~900px, then another 220px on release |
| Chrome | Header is `position: relative` and scrolls away; hint + `00 / 06` counter sit in the sticky stage |
| Mobile | No re-layout: same 440px leaves, 6921px stage, book clipped 50px each side |

### 11.2 Measured turn curve (leaf 0)

| Scroll | 1000 | 1100 | 1200 | 1300 | 1400 | 1500 | 1600 | 1700 | 1800 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| deg | -0.4 | -6.3 | -26.7 | -68.6 | -126.8 | -160.5 | -176.0 | -179.9 | -180 |
| % of turn | 0 | 3.5 | 14.8 | 38.1 | 70.4 | 89.2 | 97.8 | 99.9 | 100 |

Asymmetric: slow break-away, fast middle, long settle. Closest CSS form is `cubic-bezier(0.55, 0, 0.1, 1)`; implemented as `CustomEase.create("bookTurn", "M0,0 C0.55,0 0.1,1 1,1")`.

### 11.3 Our implementation (D13)

| Reference | Draftloft |
| --- | --- |
| 6 leaves / 6 turns / 7380px | 4 leaves / 3 turns / 2400px (`TURN 560`, `HOLD_START 340`, `HOLD_END 380`) |
| CSS `position: sticky` | ScrollTrigger pin (the landing `<main>` is `overflow-hidden`, which breaks sticky) |
| 220px drift | `xPercent: -25 → 0` (half a page of a 2-page-wide block) |
| 800px per turn | 560px per turn |
| Counter `00 / 06` | `00 / 03`, flips at each turn start via `onUpdate` |
| No reduced-motion path | Static 4×2 contact sheet (`display: contents` on leaf/hinge), no pin, no 3D |
| Clipped on mobile | Page size derived from `min(44vw·1.36, 100svh − 14rem, 571px)`; deck hidden below 700px |

**Verification numbers (2026-11-27):** counter boundaries at 340 / 900 / 1460 / 2020; leaf angles at 480/620/760 = −24.4° / −143.3° / −174.0° (matches the ease); 4th leaf never turns; no console errors; `overflowX` 0; feed shelf still scrubs 120 → −943 after the new section.

**Do not** add `filter`/`opacity` to `.book`, `.book-leaf` or `.book-hinge` — they flatten `preserve-3d` and the turn collapses into a 2D squash. Use `box-shadow` on the faces for depth instead.
