# Claude Code Design Skills

Skills installed for this project, and when to use each one. Project skills live in `.claude/skills/`. Claude picks them up automatically when a request matches, or you can invoke one by name, for example `/web-design-guidelines`.

> These are third-party skills, and they run with full agent permissions. Review a skill's `SKILL.md` before relying on it.

---

## Plugin: frontend-design (claude-plugins-official, global)

| Skill | Use it for |
|---|---|
| `frontend-design:frontend-design` | Giving new or reworked UI a distinctive visual direction (typography, layout, color) so it doesn't look templated. |

## UI/UX Pro Max (`uipro init --ai claude`)

| Skill | Use it for |
|---|---|
| `ui-ux-pro-max` | A large UI/UX knowledge base: 67 styles, 96 palettes, 57 font pairings, 25 chart types, 13 stacks (Next.js, Tailwind, shadcn/ui, and others). Use it to plan, build, review, or fix landing pages, dashboards, SaaS, and portfolio UIs, especially when choosing a style, palette, or font pairing. |

## Taste Skill (Leonxlnx/taste-skill)

| Skill | Use it for |
|---|---|
| `design-taste-frontend` | An "anti-slop" skill for company and landing sites at the level of figma.com and x.ai. It enforces plain copy, one design system, one section per screen, real imagery, a hero entrance, restrained micro-interactions, and a browser-based finish check. Use it when building, redesigning, or polishing a landing or marketing page. |

## Vercel agent skills (vercel-labs/agent-skills)

| Skill | Use it for |
|---|---|
| `web-design-guidelines` | Auditing UI code against Vercel's Web Interface Guidelines, covering accessibility, UX, and best practices. Use it with prompts like "review my UI", "check accessibility", or "audit design". |

## Emil Kowalski skills (emilkowalski/skills)

**Routing and philosophy**

| Skill | Use it for |
|---|---|
| `ask-emil` | Not sure which skill fits? Ask this one and it routes you to the right skill or flow below. |
| `emil-design-eng` | General UI polish: press and hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path tricks. |
| `apple-design` | Apple-style fluid, physical motion and design foundations for the web: springs, sheets, materials and depth, typography, reduced motion. |
| `learn-taste` | Turning design corrections from a session into lasting rules in DESIGN.md, a project skill, or a lint check. |

**Building animations**

| Skill | Use it for |
|---|---|
| `animate` | Building a web animation from scratch, making the decisions in order: whether to animate, which tool, which properties, curve, interrupt, exit. |
| `animate-expo` | The same process for React Native and Expo, using Reanimated, Gesture Handler, and haptics. |
| `choreograph` | Coordinating several elements that move together: staggered lists, hero entrances, view swaps, multi-step flows. |
| `gestures` | Drag, swipe, sheet, pull-to-refresh, and hold-to-confirm interactions that track the finger 1:1. |
| `animation-vocabulary` | Finding the exact name for a motion effect you can only describe ("the bouncy popover thing" → Pop in). |

**Auditing and fixing animations**

| Skill | Use it for |
|---|---|
| `find-animation-opportunities` | Read-only. Finds places that should animate and proposes exact values. |
| `improve-animations` | Read-only. Produces a prioritized motion audit plus implementation plans. |
| `review-animations` | Strict review of animation code against a high craft bar. |
| `remove-animations` | Removes motion the UI doesn't need, for when the app "feels slow" or over-animated. Only subtracts. |
| `animation-performance` | Fixing janky or dropped-frame animations: composite-only properties, CSS vs JS, main-thread work. |

**UI quality and tooling**

| Skill | Use it for |
|---|---|
| `break-ui` | Stress-testing a component with worst-case data (long names, emoji, empty states, huge numbers) and reporting what breaks, with fixes. |
| `mobile-native` | Making a web app feel native on phones: 100vh bug, tap highlight, input zoom, notch safe areas, sticky hover. |
| `prototype` | Building several genuinely different versions of a UI piece behind a live picker so you can choose one. |
| `pick-ui-library` | Choosing a library for a frontend task (primitives, toasts, drawers, command menus, charts, drag and drop, state). |
| `ask-sonner` | Setting up, styling, or debugging Sonner toasts in React. |
| `write-swift` | Modern Swift and Swift 6 concurrency. Not relevant to this Next.js project. |

## Marketplace: freshtechbro/claudedesignskills (pending)

You need to run this yourself in Claude Code, because slash commands can't be run from inside a session:

```
/plugin marketplace add freshtechbro/claudedesignskills
```

Then open `/plugin`, browse the marketplace, and install the plugins you want. Add them to this file once they're installed.

---

## Suggested picks for Draftloft (Next.js landing site)

- **Designing or redesigning a section:** `design-taste-frontend` or `frontend-design`, with `ui-ux-pro-max` for palettes and font pairings
- **Adding motion:** `find-animation-opportunities`, then `animate` or `choreograph`
- **Before shipping:** `web-design-guidelines`, `review-animations`, `break-ui`, `mobile-native`
