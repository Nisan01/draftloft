# Draft Loft — Design Guidelines

The visual and motion language of Draft Loft, plus the decisions the project owner has already made.
**Section 6 lists feedback that was given explicitly — do not undo it.**

---

## 1. Identity

Draft Loft should feel like a warm, editorial digital library: paper, cloth-bound books, oak
shelves, ink. Premium and calm, never a generic SaaS page or blog template.

The landing page teaches the product *by showing it*, in this order:

1. You can **discover** stories by others.
2. **Rooms** group stories by interest.
3. Anyone with an account can **write and publish**.

## 2. Colour

Landing tokens (defined on `.landing` in `components/landing/landing.css`):

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F7F2EB` | Page background, 3D scene background and fog |
| `--beige` | `#EAE2D6` | Floor, image placeholders, still-mode bands |
| `--olive` | `#8B9A6E` | Decorative accent, highlights |
| `--olive-deep` | `#5A6840` | Text-safe accent (italic headline words, links, buttons) |
| `--ink` | `#23251C` | Primary text |
| `--ink-soft` | `#57574B` | Secondary text |
| `--hair` | `rgba(55,55,47,.18)` | Hairlines and borders |

Room colours (in `content.ts`): Technology `#7E8B9A`, Travel `#C39A6B`, Creativity `#A3563B`,
Lifestyle `#8B9A6E`, Fiction `#37372F`. Use them for small accents only (pins, tags, rugs).

Reading modes are the six palettes in `lib/theme/palettes.ts` (Ink, Sage, Plum, Amber, Blue,
High contrast). Never invent a mode the product does not have (there is no dark mode).

On top of the palette a reader may pick a **typeface** (Fraunces, Literata, Garamond, Lora,
Source Serif, Geist, Atkinson; default Literata) and a **page texture** (Clean, Paper, Old book,
Vintage, Parchment, Linen, Notebook; default Paper). Textures are pure CSS overlays (`.tex[data-texture]`
in `components/account/account.css`), never image files, and must stay subtle enough to read on.

Avoid: gradients as decoration, glassmorphism, neon, pure black backgrounds.

## 3. Typography

| Role | Font | Notes |
| --- | --- | --- |
| Display / headlines | Fraunces (variable) | Weight ~340, tight tracking (-0.035em), line-height ~0.94 |
| Emphasis | Fraunces italic, `WONK 1` | One or two words per headline, in `--olive-deep` |
| Body / UI | Geist | 1rem–1.2rem, line-height 1.5, max ~34ch |
| Labels | Geist Mono | 0.64–0.72rem, uppercase, 0.1–0.14em tracking |

Rules:
- Each scene: small mono label (`02 Discover`) → one large headline → at most one short line.
- Headlines use `text-wrap: balance`; paragraphs `text-wrap: pretty`.
- Typography may animate (weight, position, mask reveals) but must stay readable at every frame.

## 4. Layout

- Side gutter `--gutter: clamp(1rem, 4vw, 3.5rem)` is shared by header, scenes and footer, so the
  logo aligns with every scene's label.
- Desktop: copy column on the left (≤ ~46vw), the visual on the right.
- Phones (< 820px): visual in the upper part of the screen; copy sits on a paper card at the bottom.
- Rounded radii: cards 16px, photos 10–12px, pills 999px.
- Shadows are soft and warm (`rgba(55,55,47,…)`), never grey-blue.

## 5. Motion

- **GSAP is the only animation library; Lenis the only scroll system.**
- Scroll-driven motion is scrubbed and reversible. Everything reads from the journey value P.
- Ease: `power3.out` / `expo.out` for entrances, `power2.in` for exits, `back.out` / `bounce.out`
  only for playful objects (icons, postcards).
- Exits are faster than entrances. Content never waits on an intro: the hero intro is ~1s and is
  skipped under reduced motion.
- Prefer transform, opacity and clip-path. Avoid animating layout except the hero font weight.
- Ambient loops (icon bob, steam, paper drift) are subtle; CSS loops are cancelled by the global
  reduced-motion rule.
- 3D objects must not intersect: no leaning or tilting books; hover slides a book straight out.

## 6. Owner decisions (keep these)

| Area | Decision |
| --- | --- |
| Navigation | Only **Explore · Rooms · Account** in the centre; **Start writing** button top-right. |
| Hero | No buttons in the hero (Explore is in the nav, Start writing in the header). No "scroll to…" cue. |
| Copy | No unnecessary text. **No long dashes (— or ———) anywhere**, including decorative rules. |
| Wording | Do not use the word "Essays" (feels boring). The Room is called **Fiction**; the third story is tagged **Memoir**. |
| Discover | Leads with the distinguishing feature **"Read your way"** (reading modes). Each story card is shown in a *different* reading mode (Amber with paper texture + small photo, High contrast, Plum with drop cap) with a short taste and **Read more**. One card at a time. |
| Rooms | **No 3D** in the Rooms scene (rejected: arches/portals, display tables, a 3D hallway with doors, a path with a book). Use real photos with a distinct GSAP entrance per Room, plus small shaded icons that bounce on top of the photos (Travel has a walking hiker). |
| Floating paper | Only in the hero and around the notebook. |
| Shelf | Realistic oak case with a brass **Draftloft** nameplate on the crown; books slide out on hover. |
| Footer | Logo, "Back to top", copyright. No footer link list. |
| Logo | Clicking it scrolls smoothly to the top on the landing page. |
| Explore | Pinboard layout: masonry cards ending in an even row of four; feature story shown as a framed print (paper mat, fine ink rule), no glass; pinned notes on the board. No 3D. |
| Rooms page | `/rooms` shows each Room as one 3D book like the landing's featured books, in a simple row. **No room-like dioramas** (rejected). Room pages reuse the Explore layout and have a search box. |
| Images | Self-hosted in `public/rooms/` (from Pixabay). Credits are listed in `content.ts`. |

## 7. Accessibility

- Every scene is real, semantic DOM with headings; the 3D canvas is `aria-hidden`.
- Hidden scene layers are `inert` and `visibility: hidden` (not focusable).
- Text contrast: body text uses `--ink` / `--ink-soft` on paper; olive text uses `--olive-deep`.
- Reduced motion keeps the content and the scroll-linked story, removes autoplay and inertia.
- Links go to real routes only; never link to a feature that doesn't exist.
