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

Draft Loft is a Next.js app backed by a Neon Postgres database. Stories, Rooms, publishing and each reader's own data (saved stories, highlights, reading progress, reading settings, My Rooms) are stored in the database. Readers sign in with Google or GitHub; anyone can read without an account.

| Area | Current status |
| --- | --- |
| Landing page | Done: five-scene cinematic scroll journey (3D shelf, reading modes, Rooms, notebook) |
| Explore and Rooms | Done: read stories from the database (cached for 60 seconds) |
| Article reader | Done: reading settings, focus mode, highlights, bookmarks, reading progress, all saved to the database |
| Writer editor | Done at `/write` (Tiptap): rich text, images, autosaved drafts on this device, **Publish saves to the database** |
| Account page | Done: Continue reading, Saved, Highlights, Reading mode, My Rooms, History and My writing from the database |
| Database | Neon Postgres + Drizzle: users, rooms, articles, tags, bookmarks, highlights, reading progress, reading preferences, followed Rooms |
| Authentication | Done: sign in with Google or GitHub (Auth.js, sessions stored in the database) |
| Media | Done: images are compressed in the browser (WebP, about 250 to 450 KB) and uploaded straight to S3-compatible object storage; stories keep only the image links |
| Engagement | Done: responses with replies, five reactions, following writers, writer profiles, notifications |
| Admin panel | Done: overview numbers, moderation of reported responses, user roles, featuring and unpublishing stories |
| Writer tools | Done: My writing on Account lists your stories with reads, reactions, responses and saves, with Edit and Delete |
| CI/CD | GitHub Actions: type check, lint and build on every push and pull request; deploys to Vercel from `main` |

Screens not listed as done (feed, search, tags, writers index) still use sample data or placeholder actions.

### Update: 7 December 2026

**Database (Neon Postgres + Drizzle)**
- Explore, Rooms and the article reader now read real stories from the database. 11 Rooms, 28 writers and 198 stories are loaded by the seed script.
- Pages load in about 50 ms once cached: story data is cached for 60 seconds, each page needs one database round trip, and an article shows a quiet loading placeholder while it opens.
- The `users` table already has the shape NextAuth expects, so adding login later will not change existing data.

**Publishing**
- **Publish** on `/write` saves the story and opens it. It appears on Explore and in its Room straight away.
- The first published story upgrades the account from reader to writer.
- Images are resized and turned into WebP in the browser (about 100 to 200 KB each). A story can carry about 1 MB of images for now.

### Update: 17 December 2026

**Admin panel** (`/admin`, admins only)
- **Overview**: accounts, writers, stories, responses, reactions and reported responses, with the last 7 days.
- **Moderation**: reported responses, one card each; keep or remove, and see who resolved what.
- **Users**: search, filter by role, change roles. Nobody can remove their own admin role.
- **Stories**: feature a story (it leads Explore and its Room), unpublish it (hidden everywhere, nothing deleted) or put it back.
- Make the first admin with `npm run admin:grant -- <username or email>` (the person must have signed in once). After that, admins manage roles in `/admin/users`. Admins open the panel from the **Admin** button on their Account page.

**Engagement**
- Every story has reactions (Insightful, Loved it, Made me think, Inspiring, Learned something) and a **Responses** section with one level of replies. People can remove their own responses; a story's writer and admins can remove any response on it; anyone signed in can report one.
- Follow writers from the story byline or from their profile at `/writers/<username>`, which now shows their real stories and follower counts.
- `/notifications` lists responses, replies, reactions, new followers and new stories from writers you follow. A small dot on **Account** in the header shows when something new is waiting.
- Visitors can read responses and see counts; reacting, responding and following ask them to sign in.

### Update: 16 December 2026

**Images in object storage**
- Images added in `/write` are compressed in the browser (WebP, up to 2000 px wide for the story and 2400 px for the cover, quality kept at 0.75 or above) and uploaded straight to an S3-compatible bucket with a short-lived signed link. The database stores only the link.
- The 1 MB limit per story is gone.
- Images from older stories have moved out of the database and were re-compressed on the way (0.36 MB to 0.27 MB). `npm run db:migrate-images` does this (dry run first; add `-- --apply` to move them) and is safe to run again.
- `npm run storage:cleanup` deletes images that no story uses any more (for example, removed from a draft), once they are older than 14 days. Dry run first; add `-- --apply` to delete.

**Your reading, saved to your account**
- Saved stories, highlights, how far you have read each story, your reading look (colour, size, typeface, texture, layout) and My Rooms are stored in the database.
- Each Room page has an **Add to my Rooms** button.
- The Account page shows only your real data, with short hints where a section is still empty.
- Anything saved in the browser before this update is moved into the database automatically, once.

**CI/CD**
- The GitHub workflow type checks, lints and builds with the `DATABASE_URL` secret, then deploys `main` to Vercel.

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
- Drafts save automatically on this device. (Since 7 December, Publish saves to the database.)

---

## Landing Page Vision

The planned Draft Loft landing page will introduce the product through an immersive, scroll-driven visual experience.

Rather than simply explaining the platform with static sections, the page will visually demonstrate how Draft Loft works.

**The experience:**

1. **Hero · Enter Draft Loft:** Brand identity, expressive typography, and a central 3D book or bookshelf.
2. **Discover Stories:** The camera moves towards the bookshelf. Books separate, rotate, and reveal story previews.
3. **Explore Rooms:** Bookshelf elements transform into topic-based Rooms and immersive discovery spaces.
4. **Write Your Story:** The environment transitions into an open 3D notebook, introducing the writing and publishing experience.
5. **Final Invitation:** A memorable closing scene with clear options to explore stories or start writing.

**Planned animation technology:**

- Three.js / React Three Fiber · 3D environments, books, notebooks, lighting, and camera movements.
- GSAP + ScrollTrigger · Cinematic scroll timelines, scene transitions, and typography animations.
- Framer Motion · UI interactions and smaller transitions.
- Lenis · Smooth scrolling coordinated with GSAP.

The creative direction combines modern editorial design, warm paper textures, expressive typography, and cinematic 3D storytelling.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.2.12 |
| UI Library | React 19.2.4 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Global CSS |
| Database | Neon Postgres (serverless, HTTP driver) |
| ORM | Drizzle ORM 1.0 (drizzle-kit for schema push and Studio) |
| Rich text editor | Tiptap 3 |
| Authentication | Auth.js v5 (NextAuth): Google and GitHub, database sessions |
| Media storage | S3-compatible object storage (Neon storage), presigned uploads via the AWS SDK |
| CI/CD | GitHub Actions + Vercel |
| Validation | Local validation helpers |
| 3D graphics | Three.js (plain, loaded on demand) |
| Animation | GSAP (ScrollTrigger, SplitText), CSS for hovers |
| Smooth scrolling | Lenis |

The app needs a `DATABASE_URL` to run and to build (see below).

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

### 3. Add the database connection

Create a `.env` file in the project root with your Neon connection string:

```env
DATABASE_URL="postgresql://user:password@your-host.neon.tech/neondb?sslmode=require"

# Image storage (any S3-compatible bucket). Only needed to add images in /write.
AWS_ENDPOINT_URL_S3="https://your-storage-endpoint"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_REGION="..."
S3_BUCKET="draftloft-bucket"
# Optional: serve images from a CDN or custom domain instead of the bucket address.
# S3_PUBLIC_URL="https://images.example.com"

# Login. Generate the secret with: npx auth secret
AUTH_SECRET="..."
# Google Cloud Console > APIs & Services > Credentials > OAuth client (Web).
# Redirect URI: http://localhost:3000/api/auth/callback/google (and your live site)
AUTH_GOOGLE_ID="..."
AUTH_GOOGLE_SECRET="..."
# GitHub > Settings > Developer settings > OAuth Apps.
# Callback URL: http://localhost:3000/api/auth/callback/github (one app per site URL)
AUTH_GITHUB_ID="..."
AUTH_GITHUB_SECRET="..."
```

### 4. Create the tables and load sample stories

```bash
npm run db:push   # creates or updates the tables in Neon
npm run db:seed   # loads the Rooms, writers and sample stories (safe to run again)
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Check, lint and build

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Do not run `npm run build` while `npm run dev` is running: both write to the `.next` folder, and on Windows this causes `EPERM` file errors. If they appear, stop the dev server, delete `.next` and start again.

---

## Environment Configuration

| Variable | Needed for | Where to set it |
| --- | --- | --- |
| `DATABASE_URL` | Running and building the app | `.env` locally, GitHub Actions secret, and Vercel environment variables |

Use the **same** connection string in all three places. Vercel builds the app on its own servers and cannot see GitHub secrets. If a Vercel build fails with `relation "articles" does not exist`, its `DATABASE_URL` points to a different (empty) database.

More variables will be added with login, OAuth, file storage and email.

Never commit production credentials or secrets to the repository (`.env*` is git-ignored).

---

## Database Development

| Command | What it does |
| --- | --- |
| `npm run db:push` | Makes the Neon tables match the schema files |
| `npm run db:seed` | Loads Rooms, writers and sample stories (upserts, safe to repeat) |
| `npm run db:studio` | Opens Drizzle Studio to browse the data |
| `npm run admin:grant -- <username or email>` | Makes an existing account an admin |
| `npm run db:generate` / `npm run db:migrate` | SQL migrations, for when real data needs careful changes |

**Where things live**

- `utils/db/schema/`: the tables. `auth.ts` (users and the NextAuth tables), `content.ts` (rooms, articles, tags), `reader.ts` (bookmarks, highlights, reading progress, reading preferences, followed Rooms), `engagement.ts` (comments, reactions, follows, notifications, reports).
- `utils/db/seed.ts`: the seed script.
- `lib/db/index.ts`: the shared database connection (`getDb()`).
- `lib/db/queries/`: reads for pages (`stories.ts` for Explore, Rooms and the reader; `account.ts` for the Account page).
- `app/actions/`: server actions the browser calls (`articles.ts` to publish, `reader.ts` for bookmarks, highlights, progress, settings and Rooms, `comments.ts` and `engagement.ts` for responses, reactions and follows, `notifications.ts`).
- `app/api/engagement/[slug]` and `app/api/notifications/unread`: reads the reader and the header make on every page.
- `lib/auth/current-user.ts`: who the current user is (null for visitors).

**Tables**

| Group | Tables |
| --- | --- |
| Accounts | `users`, `accounts`, `sessions`, `verification_tokens` (NextAuth shape) |
| Content | `rooms`, `articles` (body stored as JSON), `tags`, `article_tags` |
| Reader data | `bookmarks`, `highlights`, `reading_progress`, `reading_preferences`, `user_rooms` |
| Engagement | `comments`, `reactions`, `follows`, `notifications`, `reports` |

Schema changes are not applied by CI/CD. After changing a schema file, run `npm run db:push` yourself.

---

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

1. Checks that the `DATABASE_URL` secret exists.
2. Installs dependencies, type checks, lints and builds.
3. On a push to `main`, deploys to Vercel (needs the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` secrets, and `DATABASE_URL` set in the Vercel project).

---

## Project Direction

Draft Loft is being built in phases.

**Product experience (done)**
- Landing page, Explore, Rooms, article reader, writer and Account page.

**Database phase 1: content (done)**
- Neon + Drizzle schema, seeded Rooms and stories, pages reading from the database, publishing.

**Database phase 2: reader data (done)**
- Saved stories, highlights, reading progress, reading settings and My Rooms per account.

**Accounts and media (done)**
- Login with Google and GitHub; images in S3-compatible object storage.

**Engagement (done)**
- Responses and reactions, following writers, notifications.

**Administration (done)**
- Moderation of reported responses, user roles, featured and unpublished stories.

**Writer tools (done)**
- Edit and delete your own stories, drafts on your account, per-story numbers (Account, My writing).

**Next: the remaining sample-data screens**
- Feed, search, tags and the writers index.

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

**Draft Loft · Discover something. Explore ideas. Tell your story.**