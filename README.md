# Draft Loft

**A place to discover stories, explore ideas, and publish your own.**

Draft Loft is a free, distraction-free reading and publishing platform for readers, writers, and creators. Inspired by the simplicity of Medium, it brings together thoughtful storytelling, topic-based communities called **Rooms**, and a clean writing experience.

Whether you're discovering something interesting, exploring a topic you love, or sharing an idea of your own, Draft Loft gives your stories a place to belong.

---

## The Idea Behind Draft Loft

Draft Loft is built around three simple experiences:

### 1. Discover Stories

Explore interesting articles, personal experiences, creative ideas, and perspectives from different writers.

- Discover featured and trending stories.
- Browse recently published articles.
- Find interesting writers and their publications.
- Search for stories that match your interests.
- Enjoy a clean, distraction-free reading experience.

### 2. Explore Rooms

Rooms are topic-based spaces where readers can discover writing around their interests.

Explore different subjects, find relevant stories, and connect with ideas from different perspectives.

Examples of Rooms:

- Technology
- Travel
- Creativity
- Lifestyle
- Personal Development
- Culture

Each Room brings related stories together, making discovery more meaningful.

### 3. Write and Publish

Every reader has a story worth sharing.

Draft Loft provides a writing experience where users can:

- Create and manage drafts.
- Write and edit articles.
- Add titles, cover images, and descriptions.
- Organize stories using tags.
- Publish their writing.
- Manage their published articles.

Writing is not restricted to a separate creator account. Any registered reader can become a writer by publishing their first story.

---

## The Reading Experience

Reading should feel comfortable, personal, and distraction-free.

Draft Loft aims to provide a customizable reading environment with:

- Clean article layouts and typography.
- Reading preferences and theme palettes.
- Book-inspired reading modes.
- Adjustable reading appearance.
- Bookmarks and reading progress.
- Highlights and article interactions.

The long-term vision includes a **Digital Bookshelf**, giving readers a personal place to revisit saved stories and continue their reading journey.

---

## How Draft Loft Works

1. **Discover:** Visitors explore stories, writers, tags, and topics.
2. **Read:** Users can read articles and personalize their reading experience.
3. **Engage:** Signed-in readers can react, comment, highlight, bookmark, and follow writers.
4. **Write:** Any registered user can start writing and save drafts.
5. **Publish:** On their first successful publication, a reader is automatically upgraded to the writer role.
6. **Explore further:** Published articles become discoverable through feeds, writer profiles, search, and topic-based Rooms.
7. **Moderate:** Administrators manage platform content, reports, users, tags, and featured stories.

---

## User Roles

Draft Loft follows a role-based product model.

| Capability | Reader | Writer | Admin |
| --- | :---: | :---: | :---: |
| Read articles | Yes | Yes | Yes |
| Comment and react | Yes | Yes | Yes |
| Highlight and bookmark | Yes | Yes | Yes |
| Follow writers | Yes | Yes | Yes |
| Create and edit own articles | No | Yes | Yes |
| Publish articles | No | Yes | Yes |
| Upload article images | No | Yes | Yes |
| Manage own articles | No | Yes | Yes |
| Moderate reported content | No | No | Yes |
| Manage users and roles | No | No | Yes |
| Manage tags and featured content | No | No | Yes |
| View platform analytics | No | Own articles | Platform-wide |

**Account progression:** New users start as Readers. After their first successful publication, they are automatically upgraded to Writers.

---

## Current Development Status

Draft Loft is currently a Next.js front-end/product scaffold with sample data. Its main routes, layouts, reader and writer experiences, and administrative screens are in place.

| Area | Current status |
| --- | --- |
| Landing page | Done: five-scene cinematic scroll journey (3D shelf, reading modes, Rooms, notebook) |
| Feed and discovery | Working with sample article data |
| Article reader | Done (dummy content): reading settings, focus mode, highlights, bookmarks |
| Writer editor | Done at `/write` (Tiptap): rich text, images, pull quotes, autosave; publishing waits for login |
| Writer dashboard | Route structure for drafts, articles, analytics, and settings |
| Admin panel | Route structure for metrics, moderation, users, tags, and featured content |
| Search API | Working against local mock article data |
| Theme and preferences | Front-end components available |
| Authentication | Placeholder; NextAuth not yet integrated |
| Database | Neon + Drizzle: users (NextAuth-ready), rooms, articles, tags; seeded; Explore, Rooms and reader read from it |
| Media uploads | UploadThing integration is pending |
| Persistence | Production database integration is pending |

Features shown in the current interface may use sample data or placeholder actions until their backend integrations are completed.

### Update: 6 December 2026

**Article reader (`/articles/[slug]`)**
- Every story on Explore, Rooms and Account now opens a full reading page (dummy content for now).
- Reading settings: colour, text size, typeface, alignment (left or justified), line spacing, column width, page texture.
- Image placement: in the column, wrapped in the text, wide, or text only.
- Focus mode hides the header and panels; the toolbar tucks away while scrolling down.
- Select text to highlight it in four colours, copy a quote, or open a list of your highlights.
- Bookmark stories; saved stories and highlights also appear on the Account page.
- Toolbar is transparent at the top and blends with the paper texture when scrolling.

**Writer (`/write`)**
- **Start writing** now opens the writer directly (login will be added later).
- Room picker, title, subtitle ("Add a subtitle…", wraps when long), drag and drop cover image.
- Select text for bold, italic, underline, strikethrough, highlight, links, headings and pull quotes.
- **+** button on empty lines adds an image, heading, pull quote, list or divider.
- Drop, paste or pick images; drag them between paragraphs; place them in the column, wide, or wrapped left or right.
- Toolbar with undo and redo, alignment, heading, pull quote, add image, word count, Preview and Publish.
- Drafts save automatically on this device. Publishing will work once accounts and the database are connected.

---

## Landing Page Vision

The planned Draft Loft landing page will introduce the product through an immersive, scroll-driven visual experience.

Rather than simply explaining the platform with static sections, the page will visually demonstrate how Draft Loft works.

**The experience:**

1. **Hero — Enter Draft Loft:** Brand identity, expressive typography, and a central 3D book or bookshelf.
2. **Discover Stories:** The camera moves towards the bookshelf. Books separate, rotate, and reveal story previews.
3. **Explore Rooms:** Bookshelf elements transform into topic-based Rooms and immersive discovery spaces.
4. **Write Your Story:** The environment transitions into an open 3D notebook, introducing the writing and publishing experience.
5. **Final Invitation:** A memorable closing scene with clear options to explore stories or start writing.

**Planned animation technology:**

- Three.js / React Three Fiber — 3D environments, books, notebooks, lighting, and camera movements.
- GSAP + ScrollTrigger — Cinematic scroll timelines, scene transitions, and typography animations.
- Framer Motion — UI interactions and smaller transitions.
- Lenis — Smooth scrolling coordinated with GSAP.

The creative direction combines modern editorial design, warm paper textures, expressive typography, and cinematic 3D storytelling.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.2.12 |
| UI Library | React 19.2.4 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Global CSS |
| Database target | Neon Postgres |
| ORM target | Drizzle ORM |
| Authentication target | NextAuth |
| Media storage target | UploadThing |
| Validation | Local validation helpers |
| 3D graphics | Three.js (plain, loaded on demand) |
| Animation | GSAP (ScrollTrigger, SplitText), CSS for hovers |
| Smooth scrolling | Lenis |

The production integrations are still being developed. The current application can run its mock-data experience without production service credentials.

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <repository-url>
cd draftloft
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```bash
npm run build
```

### 5. Run linting

```bash
npm run lint
```

---

## Environment Configuration

The current mock-data experience can run without production service credentials.

Database integration requires:

```env
DATABASE_URL="postgresql://..."
```

Additional environment variables will be required as authentication, OAuth, media uploads, and email integrations are implemented.

Never commit production credentials or secrets to the repository.

---

## Database Development

The project includes an initial Drizzle configuration.

Push the current schema:

```bash
npm run db:push
```

Open Drizzle Studio:

```bash
npm run db:studio
```

The existing schema is still a starter `users` table. The planned product schema will expand to support:

- Users and roles
- Articles and drafts
- Rooms and tags
- Article-tag relationships
- Reactions
- Comments
- Highlights
- Follows
- Bookmarks
- Reading progress
- Reports
- Notifications

---

## Project Direction

Draft Loft is being developed in phases.

**Phase 1 — Product Experience**
- Landing page redesign.
- Story discovery and feed.
- Rooms and topic exploration.
- Article reading experience.
- Writing and publishing interface.

**Phase 2 — Core Backend**
- Neon Postgres integration.
- Complete Drizzle schema.
- Authentication and role management.
- Article and draft persistence.
- Media uploads.

**Phase 3 — Engagement**
- Comments and reactions.
- Bookmarks and highlights.
- Following writers.
- Notifications.
- Digital Bookshelf and reading progress.

**Phase 4 — Administration**
- Content moderation.
- User and role management.
- Featured stories and Room management.
- Platform analytics.

---

## Requirements and Documentation

For detailed product requirements, design decisions, color-palette guidance, implementation phases, and AI development handoff instructions, refer to:

- [docs/PRODUCT.md](docs/PRODUCT.md): short brand and experience brief.
- [docs/PRD.md](docs/PRD.md): product requirements.
- [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md): code structure and how the landing page works (start here before changing code).
- [docs/DESIGN_GUIDELINES.md](docs/DESIGN_GUIDELINES.md): colours, type, motion, and decisions the owner has already made.
- [docs/DEVELOPMENT_STATUS.md](docs/DEVELOPMENT_STATUS.md): what is done, what is pending, known issues, decision history.
- [docs/SKILLS.md](docs/SKILLS.md): Claude Code design skills installed for this project.
- [README.md](README.md): project overview and setup.

---

**Draft Loft — Discover something. Explore ideas. Tell your story.**