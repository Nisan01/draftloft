# Draft Loft — Development Status

Last updated: 2026-12-02. Update this file whenever something ships or a decision changes.

---

## 1. Summary

The **landing page** is a finished, working cinematic experience. The **application** behind it
(feed, reader, editor, dashboard, admin) is a front-end scaffold running on sample data; auth,
database and uploads are not wired yet.

## 2. Status by area

| Area | Status | Where |
| --- | --- | --- |
| Landing page (5-scene journey) | ✅ Done | `components/landing/` |
| Landing fallbacks (reduced motion, no WebGL, calm) | ✅ Done | `draftloft-landing.tsx` |
| Header / footer | ✅ Done | `components/site/` |
| Reading modes (palettes) | ✅ UI works, saved in localStorage | `components/theme/`, `lib/theme/` |
| Explore page (pinboard, 6 fixed layouts) | ✅ Done, dummy content | `components/explore/`, `app/explore` |
| Rooms page (3D books) + Room pages | ✅ Done, dummy content | `components/rooms/`, `app/rooms` |
| Account page (demo) | 🟡 UI only, localStorage, no backend | `components/account/`, `app/account` |
| Reading prefs (font, texture, size) | 🟡 Saved; not yet applied in article reader | `lib/theme/reading-fonts.ts` |
| Feed & discovery | 🟡 Sample data | `app/feed`, `lib/utils/mock-data.ts` |
| Article reader | 🟡 UI, sample data | `app/articles/[slug]`, `app/_reader` |
| Editor / publishing | 🟡 UI shell | `app/write`, `app/editor`, `app/_writer` |
| Writer dashboard | 🟡 Route scaffolds | `app/dashboard` |
| Admin panel | 🟡 Route scaffolds | `app/admin` |
| Topics (`/tags`, `/tags/[slug]`) | 🟡 Mock list + DB query | `app/tags` |
| Search API | 🟡 Mock data | `app/api/search` |
| Authentication | 🔴 Stub (`auth()` returns null) | `auth.ts`, `lib/auth` |
| Database schema | 🔴 Starter `users` table only | `utils/db/schema/schema.ts` |
| Route protection | 🔴 `proxy.ts` matcher only, no checks | `proxy.ts` |
| Media uploads | 🔴 Pending (UploadThing) | `app/api/uploadthing` |

## 3. Landing page: what was built

1. **Hero:** split-text headline that loosens and gains weight on scroll; 3D oak bookshelf with
   brass "Draftloft" nameplate, compartment shading, lying stacks; books slide out on hover;
   floating paper.
2. **Discover:** three featured books leave the shelf and turn to show photo covers; the left column
   introduces **Read your way** (reading modes) and shows each story as a card in a different
   reading mode (Amber, High contrast, Plum) with **Read more**.
3. **Rooms:** 3D fades out; five Rooms (Technology, Travel, Creativity, Lifestyle, Fiction), each a
   three-photo collage with its own GSAP entrance (blinds, postcards, spin-blur, circle reveal,
   page unfold) and bouncing shaded icons (hiker walks across the Travel photo).
4. **Write:** a notebook rises, the cover opens, a page turns, a title types itself, ink lines
   appear, a "Published" stamp lands; the page turns into a book.
5. **Final:** the new book is shelved in a reserved gap with a glowing "Your story" spine; final
   headline and CTAs; footer with Back to top.

## 4. Decision history (landing page)

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-01 | Rebuilt the landing page around one journey value P | Exact reverse scrolling, 3D and type in sync |
| 2026-12-01 | Reduced motion keeps the scroll story (was: fully static) | Owner's PC has animations off and saw a static page |
| 2026-12-01 | One shared per-frame ease for P; DPR cap; no per-frame allocations | Owner reported jerky scrolling |
| 2026-12-01 | Floating paper limited to hero + notebook | Felt cluttered |
| 2026-12-01 | Realistic shelf, nameplate, hover | Shelf felt flat |
| 2026-12-01 | Rooms: arches → display tables → 3D hallway → book on a path | Each rejected as flat or unrealistic |
| 2026-12-02 | Rooms: Pixabay photo collages + per-Room GSAP entrances | Owner asked for images with "wow" motion |
| 2026-12-02 | Nav reduced to Explore · Rooms · Account; Start writing top-right; hero buttons removed | Remove duplicate CTAs |
| 2026-12-02 | Removed leaning books and hover tilt | Books flickered when the mouse moved |
| 2026-12-02 | Removed all long dashes, scroll cue, footer links | Owner wants no unnecessary text |
| 2026-12-02 | Discover: reading-mode cards; "Essays" renamed (Fiction / Memoir) | Show the distinguishing feature; "Essays" sounds boring |
| 2026-12-02 | Room icons that bounce on photos | Owner request |
| 2026-12-02 | Logo / Back to top scroll to top | Owner request |
| 2026-12-02 | Explore page prototypes at `/explore?v=a|b|c` (Mosaic, Pinboard, Index); header Explore now links to `/explore` | Owner to pick one layout; no 3D, GSAP fades only |
| 2026-12-02 | Explore: kept Pinboard only; last four cards form an equal-height row; frosted glass panel with olive inner rule on the feature story; smooth note hover/press | Owner choice; ragged masonry end felt uneven. Glass is an owner-approved exception for this panel only |
| 2026-12-02 | Explore board: six fixed tiled layouts (`components/explore/layouts.ts`), Surprise me shuffles stories + layout; feature story uses the Framed print style (owner choice); hover lift driven by GSAP (CSS transitions are zeroed by the global reduced-motion rule); Back to top works | Masonry left gaps above the closing row; owner's OS has animation effects off |
| 2026-12-02 | Rooms index `/rooms` (`components/rooms/`): each Room is one CSS 3D book styled like the landing's featured books (cloth cover, title, photo plate), turned to show its spine and turning to face you on hover (the earlier 3D room dioramas were rejected); Room pages `/rooms/[slug]` reuse the Explore layout with the Room name on top, 18 dummy stories (`storiesFor`) and a search box (title, taste, writer). Header and landing Room links now point to `/rooms` | Owner request; CSS 3D, not Three.js |
| 2026-12-02 | Rooms: Technology renamed **Tech** (`/rooms/technology` still resolves); six new Rooms (Poetry, History, Nature, Work, Learning, Food) with 18 dummy stories each, reusing existing photos for now; Rooms page has no footer; books wrap 6 per row, centred | Owner request |
| 2026-12-02 | Demo account page `/account` (`components/account/`): profile (initials avatar, name, handle, bio, Log out placeholder) and Continue reading cards with progress; header Account now links to `/account` | Owner request; no backend yet |
| 2026-12-02 | Account page sections: Saved stories (remove bookmark), Highlights (link back to story), Reading mode (palette, text size, typeface, paper texture with live preview; saved to localStorage `draftloft-reading` + `draftloft-palette`, to be applied to the reader later), My Rooms (small `RoomBook` covers, now in `components/rooms/room-book.tsx`), Reading history, My writing (links to /dashboard and /write), Edit profile dialog (photo, name, username, bio; localStorage) | Owner request; Following left out on purpose |
| 2026-12-02 | Reading mode: 7 typefaces (Fraunces, Literata, EB Garamond, Lora, Source Serif 4, Geist, Atkinson Hyperlegible; extra fonts via next/font in `lib/theme/reading-fonts.ts`) and 7 CSS page textures (Clean, Paper, Old book, Vintage, Parchment, Linen, Notebook) laid over any reading colour; live preview with drop cap | Owner wanted more choice |
| 2026-12-02 | Docs moved into `docs/` (PRD, PRODUCT, SKILLS + new design/status docs) | Make the project easy to pick up |

## 5. Known issues and follow-ups

- Explore (`components/explore/`): Pinboard layout with dummy stories. Story links point to `/articles/<slug>`, which has no data for these dummy slugs yet.

- Room links (`/tags/technology`, …) show only articles carrying those tags; they look empty until
  content uses them.
- Legacy landing files (`story.tsx`, `works.tsx`, `motion.ts`, `hero-stencil.ts`, `gl/book-scene.ts`,
  `gl/page-art.ts`, `scenes.css`) are unused and can be deleted once nobody needs them for reference.
- `selected-work.tsx` is only kept as the source of `SPREADS`; move that data into `content.ts`
  when cleaning up.
- Not yet tested on real phones / low-end GPUs (only headless Chromium with software WebGL).

## 6. Next steps (product)

Follow the phases in [PRD.md](PRD.md): core backend (Neon schema, NextAuth, persistence,
uploads) → engagement (comments, reactions, bookmarks, follows) → administration.
