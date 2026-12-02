Draft Loft — Product Requirements Document (PRD)

Document status: Updated product and design direction
Last updated: 2026-12-01
Source of truth: PRODUCT.md
Purpose: Define the product experience, design system, landing-page requirements, technical expectations, and implementation roadmap.

1. Product Overview

1.1 What is Draft Loft?

Draft Loft is a free, distraction-free publishing platform for readers, writers, and administrators.

It brings reading, writing, publishing, and story discovery together in one quiet digital space.

Inspired by the simplicity of Medium, Draft Loft aims to provide a more personal and comfortable publishing experience through thoughtful editorial design, customizable reading, and topic-based discovery.

The product revolves around three primary experiences:

Discover: Find interesting stories, perspectives, and ideas.

Explore: Browse Rooms organized around different topics and interests.

Create: Write, publish, and share original stories.

1.2 Product Principles

Free publishing and reading.

No advertisements or paywalls.

Distraction-free reading.

A writing editor that stays out of the way.

Simple story discovery.

Topic-based exploration through Rooms.

A comfortable, customizable reading experience.

Responsible publishing and content moderation.

1.3 Target Users

User

Primary need

Readers

Discover and enjoy clean, ad-free long-form writing.

Writers

Write, organize, and publish stories without distractions.

Admins

Maintain a healthy publishing environment through moderation and platform management.

2. Core Product Experiences

2.1 Discover Stories

Readers should be able to discover interesting writing without navigating through a complicated interface.

Planned discovery areas:

Featured Stories

Trending Stories

Recently Published

Recommended For You

Editor's Picks

Search

Writer discovery

The discovery experience should prioritize content and readability rather than excessive interface elements.

2.2 Explore Rooms

Rooms are topic-based spaces that organize stories around shared interests.

Examples:

Technology

Travel

Creativity

Lifestyle

Personal Development

Culture

Science

Each Room should have its own identity, description, and collection of relevant articles.

Users should be able to enter a Room, explore its stories, and discover related topics.

Rooms are a central part of Draft Loft's product identity, not simply another name for tags.

2.3 Write and Publish

Any registered user should be able to start writing.

The intended publishing experience includes:

Create and edit drafts.

Add article titles and descriptions.

Add cover images.

Organize articles into Rooms and tags.

Save drafts.

Preview articles.

Publish stories.

Manage published articles.

New users begin as Readers. After their first successful publication, the server automatically upgrades their role to Writer.

2.4 Reading Experience

Reading should feel comfortable, personal, and distraction-free.

Planned capabilities:

Clean editorial article layouts.

Typography customization.

Reading appearance preferences.

Multiple theme palettes.

Book-inspired reading modes.

Highlights and bookmarks.

Reading progress.

Digital Bookshelf for saved and previously read stories.

The Digital Bookshelf is an important long-term product feature.

3. Landing Page Requirements

3.1 Landing Page Objective

Mode: Persuade, with an Experience Centrepiece.

The landing page must introduce Draft Loft, communicate its value, and encourage visitors to explore or start writing.

It should not feel like a conventional SaaS landing page.

Instead, visitors should experience the product through a cinematic interaction inspired by physical paper, notebooks, and books.

The landing page must communicate three things immediately:

Visitors can discover interesting stories.

Visitors can explore different Rooms and topics.

Visitors can write and publish their own stories.

The animations should demonstrate these experiences rather than merely decorate the page.

3.2 Central Creative Concept

The central concept is:

A digital literary experience that behaves like physical paper.

Paper should not simply be used as a background texture. It should move, roll, fold, open, turn, and settle with convincing physical behaviour.

The main visual journey:

Printed Sheet → Revealed Page → Opening Notebook → Turning Leaves → Selected Stories on a Desk

The experience should feel connected from beginning to end.

3.3 Scene 01 — Hero: The Printed Page

The visitor arrives at a beautifully composed printed sheet.

Requirements:

Draft Loft brand identity.

A compelling editorial headline.

Short supporting copy explaining the platform.

Clear navigation and calls to action.

Physical paper as the central visual element.

The hero should look like a real printed sheet with realistic material detail, subtle shadows, paper edges, and depth.

Signature interaction:

As the visitor scrolls, the hero sheet physically rolls backwards or retracts, revealing the page underneath.

The movement should feel like interacting with a real sheet of paper, not simply fading one section into another.

The headline and supporting typography should participate in the reveal.

3.4 Scene 02 — The Opening Notebook

The revealed page transitions into a physical notebook.

Requirements:

A notebook cover that opens.

Visible paper thickness and page edges.

Individual leaves that turn around the spine.

Realistic shadows and depth.

Content revealed as pages turn.

This scene introduces the discovery experience.

Visitors should encounter selected story previews and understand that Draft Loft is a place to discover and read writing.

The experience should also communicate how different topics and Rooms help organize stories.

Rooms can be introduced through page content, printed indexes, tabs, or carefully designed editorial elements.

Do not introduce unrelated floating objects or disconnected animations.

3.5 Scene 03 — Selected Stories on the Desk

After the notebook experience, three selected pieces should settle onto a physical desk as individual notebooks.

Each notebook represents a selected story.

Requirements:

Three visually distinct notebook covers.

Realistic cloth, paper, kraft, and printed details.

Natural positioning and depth.

Clear story titles and supporting information.

Interactive selection or pickup behaviour.

Visitors should be able to interact with the selected notebooks and understand that they represent real articles they can explore.

This scene should connect the physical experience to actual Draft Loft discovery content.

3.6 Scene 04 — Rooms and Discovery

Rooms must be explained visually and clearly.

The visitor should understand that Rooms are topic-based spaces containing related stories.

Use a restrained editorial presentation:

Room names.

Short descriptions.

Relevant story previews.

Clear navigation into the selected Room.

The physical-paper visual language should continue.

Do not turn this into a generic grid of SaaS feature cards.

3.7 Scene 05 — Writing and Publishing

The landing page must demonstrate that visitors can become writers.

Show the writing experience through an editorial notebook or page-based transition.

Communicate:

Start with a blank page.

Write an idea.

Organize the story.

Publish it.

Share it with readers.

The visual narrative should connect writing with publishing and discovery.

3.8 Final Call to Action

End with a clear and memorable invitation.

Primary actions:

Explore Stories

Start Writing

The final section should maintain the paper-inspired design language and avoid generic boxed CTA layouts.

4. Motion and Interaction Requirements

4.1 Core Motion Principle

All primary scroll animations must be scrubbed and reversible.

Scrolling forward should advance the experience.

Scrolling backwards should reverse it naturally.

The animation must not depend on one-time entrance effects that cannot be revisited.

4.2 Animation Technology

Technology

Intended responsibility

Three.js / React Three Fiber

3D paper, notebook geometry, page turning, camera, lighting, and depth.

GSAP

Animation timelines and orchestration.

GSAP ScrollTrigger

Scroll-controlled scenes, pinning, scrubbing, and reversible transitions.

Framer Motion

Lightweight interface interactions and component transitions where useful.

Lenis

Optional smooth scrolling, only if it can be synchronized reliably with ScrollTrigger.

Use the existing installed dependencies and architecture where possible. Avoid unnecessary packages.

4.3 Physical Animation Quality

Paper and books should have believable physical behaviour.

Pay attention to:

Rotation around realistic hinges.

Paper thickness.

Page curvature.

Shadows during page movement.

Material response to lighting.

Natural movement and easing.

Correct depth ordering.

Smooth transitions between scenes.

Avoid flat 2D transformations pretending to be 3D physical interactions.

4.4 Typography Animation

Typography is a major part of the visual experience.

Use:

Editorial headline reveals.

Masked line transitions.

Word-by-word or line-by-line animation.

Carefully staggered text.

Elegant editorial italics.

Scroll-linked typography where appropriate.

Animation must improve the reading experience, not make text difficult to understand.

4.5 Performance and Accessibility

The experience must support:

Reduced-motion preferences.

Visitors without WebGL.

Mobile and tablet layouts.

Keyboard navigation.

Readable text and sufficient contrast.

Optimized 3D assets and textures.

Proper disposal of WebGL resources.

Clean GSAP timeline and ScrollTrigger cleanup.

Reduced-motion and no-WebGL visitors must receive a complete static layout.

Important content and navigation must never depend exclusively on animation.

5. Brand and Design System

5.1 Color Palette

The following palette is the canonical Draft Loft brand direction.

Token

Color

Purpose

Olive

#8B9A6E

Brand accent and decorative elements.

Text-safe olive

#5A6840

Olive text and interactive elements on light surfaces.

Warm Paper

#F7F2EB

Primary page background.

Beige

#EAE2D6

Secondary paper surfaces and materials.

Neutral

#EEEEEE

Neutral UI surfaces.

Ink

#23251C

Primary typography and dark details.

Use the text-safe olive for small text and important UI elements where the lighter olive does not provide sufficient contrast.

Do not introduce additional accent colors without a clear design reason.

5.2 Typography

Display: Fraunces

Editorial headlines.

Large section statements.

Elegant italic emphasis.

Story titles and expressive typography.

UI and Body: Geist

Navigation.

Body text.

Buttons and controls.

Labels, metadata, and supporting content.

Use only these two primary font families.

Typography should establish a clear hierarchy. Not every heading should be oversized or bold.

5.3 Materials and Textures

The visual identity should use physical literary materials:

Handmade paper.

Cloth-bound notebook covers.

Kraft paper.

Tipped-in photographs.

Paper edges and folds.

Subtle tape details.

Natural shadows and surface texture.

Textures should feel authentic and restrained.

Avoid excessive texture overlays that make content difficult to read.

5.4 Explicitly Avoid

Generic SaaS layouts.

Scattered decorative objects.

Unnecessary floating elements.

Gradient-heavy backgrounds.

Glassmorphism.

Stock-looking graphics.

Excessive bold headings.

Generic boxed CTA buttons.

Animations unrelated to the product story.

Visual complexity that harms usability.

6. Application Product Model

6.1 User Roles

Capability

Reader

Writer

Admin

Read articles

Yes

Yes

Yes

Comment and react

Yes

Yes

Yes

Highlight and bookmark

Yes

Yes

Yes

Follow writers

Yes

Yes

Yes

Create and edit own articles

No

Yes

Yes

Publish articles

No

Yes

Yes

Upload article images

No

Yes

Yes

Moderate reports

No

No

Yes

Manage users and roles

No

No

Yes

Manage Rooms and tags

No

No

Yes

Curate featured content

No

No

Yes

View analytics

No

Own articles

Platform-wide

New users start as Readers.

The first successful publication automatically upgrades a Reader to Writer.

Role changes and permissions must be enforced on the server, not only hidden in the UI.

6.2 Main Application Areas

Area

Purpose

Landing page

Introduce and promote Draft Loft.

Explore / Feed

Discover published stories.

Rooms

Explore topic-based content.

Article reader

Read and engage with stories.

Writer editor

Create and publish stories.

Writer dashboard

Manage articles and writing activity.

Digital Bookshelf

Revisit saved stories and reading progress.

Admin panel

Moderate and manage the platform.

Authentication

Sign in, register, and manage user sessions.

The admin panel is an application feature, not a major landing-page marketing section.

7. Technical Architecture

7.1 Current Technology Stack

Layer

Technology

Framework

Next.js 16.2.12

UI

React 19.2.4

Language

TypeScript 5

Styling

Tailwind CSS 4 and Global CSS

Animation

GSAP 3.15.0

GSAP integration

@gsap/react 2.1.2

3D target

Three.js / React Three Fiber

Database target

Neon Postgres

ORM target

Drizzle ORM

Authentication target

NextAuth

Media target

UploadThing

Validation

Existing local validation helpers

Check actual package versions and compatibility before adding or upgrading dependencies.

7.2 Current Application State

Draft Loft currently exists as a front-end/product scaffold with sample data.

The following areas have UI or route structures:

Landing page.

Feed and discovery.

Article reader.

Writer editor.

Writer dashboard.

Admin panel.

Search.

Authentication screens.

Theme and appearance settings.

The following production integrations remain in progress:

Real authentication.

Database persistence.

Full Drizzle schema.

UploadThing media handling.

Complete publishing workflow.

Real user and article data.

Do not describe placeholder actions or mock data as completed production functionality.

7.3 Architecture Rules

Preserve the existing Next.js App Router architecture.

Reuse existing components where appropriate.

Keep landing-page components separate from product application components.

Keep 3D scenes modular and independently maintainable.

Load heavy 3D components lazily where appropriate.

Avoid unnecessary changes to unrelated routes.

Keep backend and frontend responsibilities clearly separated.