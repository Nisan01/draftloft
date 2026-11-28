# Draftloft

Draftloft is a free, distraction-free publishing platform for readers, writers, and admins. It is designed as a Medium-style writing product with cleaner reading, role-based publishing, article engagement, moderation tools, and a future production backend powered by Next.js, Neon Postgres, Drizzle ORM, NextAuth, and UploadThing.

> Status: currently working as a Next.js front-end/product scaffold with sample data. Core routes, layouts, reader/writer/admin screens, and placeholder server actions are in place. Real authentication, persistence, UploadThing media handling, and the full Drizzle schema are still in progress.

## What Works Now

| Area | Current state |
| --- | --- |
| Landing page | Working Draftloft home experience |
| Feed and discovery pages | Working with sample article data |
| Article reader | Working route, reader layout, reactions UI, comments UI |
| Writer editor | Working editor shell and publishing form UI |
| Dashboard | Working route structure for drafts, articles, analytics, and settings |
| Admin panel | Working route structure for metrics, moderation, users, tags, featured content, and announcements |
| Search API | Working against local mock article data |
| Theme/preferences UI | Working front-end components |
| Auth | Placeholder implementation; NextAuth is not wired yet |
| Database | Drizzle config exists; schema is still a starter table |
| Uploads | UploadThing route is a placeholder |

## Product Model

Draftloft has three user roles:

| Capability | Reader | Writer | Admin |
| --- | :---: | :---: | :---: |
| Read articles | Yes | Yes | Yes |
| Comment, react, highlight, bookmark, follow | Yes | Yes | Yes |
| Create, edit, and publish own articles | No | Yes | Yes |
| Upload article images | No | Yes | Yes |
| Moderate reported content | No | No | Yes |
| Manage roles and bans | No | No | Yes |
| Curate featured content | No | No | Yes |
| View platform analytics | No | Own articles | Platform-wide |

New users start as readers. The intended production flow is that a reader becomes a writer automatically after their first successful publish.

## How The App Works

1. A visitor lands on the public homepage and can browse featured writing, writers, tags, and search.
2. A signed-in user starts as a reader with access to reading preferences, reactions, comments, bookmarks, follows, and notifications.
3. Any signed-in user can open the writing flow, create a draft, add article metadata, select tags, and publish.
4. On first publish, the server will upgrade the user from `reader` to `writer`.
5. Published articles appear across the feed, writer profiles, tag pages, search results, and article pages.
6. Admins review reports, manage users and tags, curate featured content, and monitor platform metrics.

## Tech Stack

| Layer | Tooling |
| --- | --- |
| Framework | Next.js 16.2.12 |
| UI | React 19.2.4, Tailwind CSS 4 |
| Database target | Neon Postgres |
| ORM target | Drizzle ORM |
| Auth target | NextAuth |
| Media target | UploadThing |
| Validation | Local validation helpers under `lib/validations` |
| Styling | Global CSS, reusable UI components, theme palettes |



## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

## Environment

The app can render the current mock-data experience without production service credentials. Database commands require:

```env
DATABASE_URL="postgresql://..."
```

Planned production integrations will also need auth, OAuth, upload, and email provider variables once those services are wired.

## Database Commands

Push the Drizzle schema to the configured database:

```bash
npm run db:push
```

Open Drizzle Studio:

```bash
npm run db:studio
```

Note: the current schema is still a starter `users` table. The full product schema is planned around users, articles, tags, article tags, reactions, comments, highlights, follows, bookmarks, reports, and notifications.


## Requirements Reference

The living product requirements document — including the color-palette audit, design decisions, phased work plan, and AI handoff instructions — is [`PRD.md`](PRD.md). Start there for any UI/color work. (An older `app-requirements.md` link was removed because that file never existed in this repository.)
