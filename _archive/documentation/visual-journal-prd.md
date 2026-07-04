# Visual Journal Website PRD

## Project summary

Build a personal **visual journal** website that presents photos and short films as a quiet, curated archive of moments rather than a social media feed or a professional client portfolio. The site should feel closest to Ollie Holder's travel portfolio reference in its photo-led presentation, minimal text, and visual storytelling emphasis, while expanding the concept to include both still photography and short films in one system.[cite:1][cite:26][web:80]

This is not a traditional travel blog, not a commercial photography portfolio, and not a social product. It should avoid social metrics, avoid text-heavy article pages, and avoid portrait-heavy or overly polished “professional photographer brand” signals that do not match the intended personal use case.[cite:1][web:156]

## Product vision

Create a site that works like a personal visual notebook: sometimes a full travel series, sometimes a local walk with 3–5 photos, sometimes a 3–10 minute short film, and sometimes a mixed entry containing both photos and video. The site should make it easy to publish small or large entries without forcing every post to feel like a major project.[cite:1][cite:74][cite:110]

The emotional goal is to let the work be seen on the creator’s own terms. The experience should feel calm, reflective, visual-first, and independent from the like/reach logic of social platforms.[cite:1]

## Core principles

- Visual first: images and video are the main content; text supports but does not dominate.[cite:1][web:80]
- Small and large entries can coexist: a journal entry may contain 3 photos or 20 photos, with or without film.[cite:1]
- Minimal but expressive metadata: date, place, type, duration, and a short intro are enough for most entries.[cite:1][web:178]
- Quiet editorial feel: the site should feel curated and intentional, not like a template gallery or content farm.[web:80][web:156]
- Photo-led, not blog-led: avoid long-form article layouts by default.[cite:1]
- Mixed media by design: photo-only, film-only, and mixed entries should all be first-class content types.[cite:74][cite:110]
- Low-maintenance publishing: the structure should be easy to maintain with Claude Code and a simple content model.[cite:1]

## Goals

### Primary goals

- Publish a personal archive of photos and short films on a custom domain without social media pressure.[cite:1]
- Support both travel entries and small everyday entries such as walks, weather, streets, or passing moments.[cite:1]
- Create a site structure that is elegant enough to feel designed, but simple enough to build with Claude Code.[cite:1]
- Make video feel native to the concept rather than bolted on later.[cite:74][cite:110]

### Secondary goals

- Keep the content model flexible enough to add tags, places, and years later.[web:178][web:183]
- Keep the site static or statically generated for fast deployment and low maintenance.[web:60][web:67]
- Allow future expansion into maps, archives, or filtering without redesigning the entire system.[web:178][web:179]

### Non-goals

- No likes, comments, follower mechanics, or engagement metrics.[cite:1]
- No marketplace or print-selling flows in version 1.
- No heavy CMS requirement in version 1.
- No complex admin dashboard in version 1.
- No long-form essay-first blogging as the default content model.[cite:1]

## Audience

### Primary audience

The creator first. The website must feel like a place they genuinely want to keep updating for themselves, not a performance layer for an imagined audience.[cite:1]

### Secondary audience

Friends, peers, and curious visitors who appreciate personal visual storytelling. They should be able to browse intuitively without needing context or explanation.[web:178][web:181]

## Reference direction

### Primary reference

- Ollie Holder travel portfolio: photo-led, minimal text, strong landscape/travel atmosphere, visual storytelling, and portfolio-like presentation.[web:80]

### Reference traits to adopt

- Large, immersive imagery.[web:80]
- Minimal copy around images.[web:80][web:156]
- Clean grid-based browsing.[web:80][web:29]
- A sense of narrative through sequencing rather than long text blocks.[web:152][web:156]

### Things to avoid

- Text-heavy travel blogs with only a few photos.[cite:1]
- Portrait-heavy or strongly commercial photography branding.[cite:1]
- Generic template-like portfolio tropes, especially overdecorated SaaS-style layouts.[web:156]
- Social feed aesthetics or infinite-scroll content addiction loops.[cite:1]

## Naming and concept framing

The site concept should be framed as a **Visual Journal**. This label is intentionally broader than “Journeys,” because entries may come from travel, local walks, short outings, weather, city observations, or film fragments.[cite:1]

Recommended positioning line options:

- A personal visual journal of photos and short films.
- Quiet notes in photo and video.
- Photos and films from walks, travels, and passing moments.

## Information architecture

Information architecture determines how content is structured, labeled, grouped, and found; this is especially important when a site contains different kinds of content that need to feel unified without becoming confusing.[web:178][web:179][web:183]

### Top-level navigation

- Home
- Journals
- Films
- About
- Contact, optional in V1 depending on whether direct outreach matters.[web:29][web:13][web:158]

### Navigation rationale

This navigation is intentionally small. A small top-level IA reduces cognitive load, keeps the site calm, and lets the content do the work rather than the interface.[web:178][web:181]

### Content hierarchy

1. Home introduces tone and routes visitors into content.
2. Journals is the main archive of mixed visual entries.
3. Films is a secondary but important media archive focused on video.
4. About provides context, intent, and a human frame.
5. Contact is optional and should stay lightweight.

## Content model

The site should be driven by a structured content model, even if the front end is static. This will make Claude Code implementation cleaner and will support future filtering, archiving, and reuse across sections.[web:178][web:183]

### Journal entry content type

Each journal entry should support:

- `title`
- `slug`
- `date`
- `year`
- `location_name` (optional)
- `country` (optional)
- `entry_type` with values `photo`, `film`, or `mixed`
- `intro` (1–3 short sentences)
- `cover_image`
- `media_blocks[]`
- `tags[]` such as `walk`, `rain`, `night`, `street`, `sea`, `train`, `travel`
- `camera` (optional)
- `duration` (for film or mixed entries)
- `related_film_slug` (optional)
- `published`
- `featured` (boolean)

### Media block model

A journal entry should support a flexible sequence of media blocks rather than a rigid gallery only. Suggested block types:

- `image_full`
- `image_pair`
- `image_triptych`
- `gallery_grid`
- `video_embed`
- `video_native`
- `text_note_short`
- `divider`

This structure supports visual rhythm without requiring the same layout every time.

### Film content type

Each film should support:

- `title`
- `slug`
- `date`
- `duration`
- `location_name` (optional)
- `intro`
- `poster_image`
- `video_url` or embed reference
- `tags[]`
- `related_journal_slug` (optional)
- `featured`

### Tag strategy

Tags should remain lightweight and descriptive. Use them for retrieval and filtering, not for SEO stuffing or overclassification.[web:178][web:183]

Suggested tag groups:

- Place: `rotterdam`, `iceland`, `japan`
- Mood/condition: `rain`, `fog`, `night`, `quiet`, `sunset`
- Subject: `street`, `coast`, `mountain`, `window`, `train`, `people`
- Format: `photo`, `film`, `mixed`

## Page-by-page requirements

## Home

### Purpose

Home should establish tone, show the latest and strongest work, and invite visitors into the archive. It should not attempt to summarize everything.[web:29][web:162]

### Required sections

1. Header / nav
2. Hero
3. Latest journals
4. Selected films
5. Featured stills or visual strip
6. About teaser
7. Footer

### Hero requirements

- One strong full-width image or a silent looped video.
- One short headline or concept line.
- One short support line.
- Optional CTA links: `Browse journals` and `Watch films`.

### Latest journals section

- Show 3 to 6 entries.
- Each card contains cover image, title, date, type, and a one-line intro.
- Mixed entries should visually indicate they contain both photo and film.

### Selected films section

- Show 1 to 3 films max on home.
- Each card contains poster, title, duration, and date.

### About teaser

- 2 to 4 short lines max.
- Link to full About page.

### Home success criteria

- A visitor understands within a few seconds that this is a personal visual journal, not a travel guide and not a commercial portfolio.[web:181][web:183]
- Visual content dominates above the fold.[web:80]

## Journals index

### Purpose

This is the main archive. It should support both browsing and discovery without becoming visually noisy.

### Required structure

- Page title and very short intro.
- Filter controls, optional in V1 but architecturally planned.
- Responsive grid or stacked list of journal cards.

### Journal card fields

- Cover image
- Title
- Date
- Optional place
- Type badge: Photo / Film / Mixed
- One-line intro

### Sorting

- Default newest first.
- Future-ready support for year archive and tag archive.

### Optional filters for V2

- By year
- By type
- By tag
- By place

## Journal detail

### Purpose

This is the core storytelling page. The experience should feel immersive and quiet.

### Required structure

1. Minimal top nav
2. Entry header
3. Intro block
4. Media flow
5. Optional short inline notes
6. Tags
7. Previous/next navigation
8. Related entries, optional

### Entry header fields

- Title
- Date
- Location, if meaningful
- Entry type
- Duration, if applicable

### Intro block

- Keep to 1–3 sentences by default.
- Allow no intro for some entries if the images are strong enough.

### Media flow requirements

- Support full-width singles.
- Support two-image pairs.
- Support uneven rhythm so every entry does not feel identical.
- Support embedded film within the sequence for mixed entries.
- Support captions, but captions should be optional and visually quiet.

### Navigation requirements

- Previous and next entry at bottom.
- Related film link if a film exists.
- Return path to Journals index.

## Films index

### Purpose

A small, elegant archive for video work. This should feel like part of the same world as Journals, not a separate brand.[cite:74]

### Required structure

- Page title and 1 short line.
- Film cards in grid or stacked poster list.
- Each card includes poster, title, duration, date, optional location.

### Film detail page or modal

Either of these can work:

- Dedicated film detail page, better for simplicity and shareability.
- Inline modal player from the index, better for speed but a bit more complex.

V1 recommendation: dedicated film detail page for clarity.

### Film detail fields

- Title
- Date
- Duration
- Video player or embed
- Short description
- Optional related journal link
- Optional still frames gallery

## About

### Purpose

Explain the person behind the journal and the reason the site exists, without turning it into a resume or client pitch.[web:184][web:29]

### Required content

- Short intro paragraph
- What this site is
- What kinds of moments tend to be collected here
- Optional short note about photos and short films
- Optional city/location
- Optional contact link

### Explicitly avoid

- Overly polished bio language
- Gear list as the hero content
- Achievement/award focus unless truly important

## Contact

### Purpose

Lightweight contact only if needed.

### Options

- Email link only
- Minimal form
- Instagram or Vimeo links only if they support the site but do not dominate it

V1 recommendation: email link only.

## Functional requirements

### Must-have

- Responsive design, mobile-first.[web:29]
- Support for photos and video on the same site.[cite:74][cite:110]
- Clean navigation.
- Journal index with cards.
- Journal detail pages with flexible media layout.
- Film index and film detail pages.
- Dark mode.
- Lazy-loaded media and optimized images for performance.[web:59][web:66]

### Should-have

- Keyboard-friendly lightbox for image viewing.
- Previous/next navigation between journal entries.
- Tag display.
- Featured content support.

### Nice-to-have later

- Filtering.
- Archive by year.
- Search.
- Map view.
- Reading mode / slideshow mode.

## UX requirements

### Browsing behavior

The site should support two main behaviors:

- Browsing by visual curiosity from the home page.
- Browsing by archive mindset from Journals or Films.

### Interaction rules

- Keep hover effects subtle.
- No distracting animations.
- No auto-playing audio.
- Videos may autoplay only if muted and only in restrained preview contexts.
- Mobile experience must feel as intentional as desktop.

### Desired feelings

- Calm
- Reflective
- Spacious
- Observational
- Personal but not confessional

## Visual design requirements

### Tone

Photo-led editorial minimalism with quiet travel atmosphere, using Ollie Holder as the strongest directional reference.[cite:1][web:80]

### Layout rules

- Left-align most text.
- Use generous whitespace.
- Avoid dense masonry overload on the home page.
- Keep image grids simple and strong.
- Use one or two layout surprises, not constant asymmetry.

### Typography direction

- Distinctive but restrained display font for titles.
- Clean, readable sans-serif for body and metadata.
- Avoid decorative overstatement.

### Copy style

- Short, precise, atmospheric.
- Never marketing-like.
- No generic “explore the beauty of...” language.

## Media requirements

### Photography

- Use optimized images in multiple sizes.
- Preserve strong aspect ratios where they matter.
- Allow portrait and landscape images, but do not let portrait-heavy layouts dominate the overall feel.

### Video

- Support short films up to around 10 minutes.[cite:74]
- Use poster images.
- Prefer hosted embed or optimized delivery rather than giant raw files for V1.[cite:109][cite:110]
- Allow films to appear both in Films and inside a Journal entry when relevant.

## Technical approach

### Recommended build approach

A static or statically generated site is the best fit because it is simple to deploy, easy to maintain, and aligns well with a curated archive model.[web:60][web:67]

Recommended options:

- Astro
- Next.js with static export
- Plain HTML/CSS/JS if simplicity is the highest priority

### Recommended hosting approach

- Netlify for deployment and custom domain support.[web:60][web:67]
- Use image optimization either at build time or with Netlify Image CDN if needed.[web:59][web:66]

### Recommended content storage for V1

- Markdown or JSON content files in the repo.
- Assets in structured folders.

### Suggested folder structure

```text
/content
  /journals
    rotterdam-rain-walk.md
    iceland-roadside-light.md
  /films
    iceland-memory-film.md
/public
  /images
  /video-posters
/src
  /components
  /layouts
  /pages
```

## Metadata schema examples

### Journal entry example

```yaml
---
title: "Rain after six"
slug: "rain-after-six"
date: "2026-06-18"
year: 2026
location_name: "Rotterdam"
country: "Netherlands"
entry_type: "mixed"
intro: "A short walk after rain. A few windows, wet pavement, and the last light."
cover_image: "/images/rain-after-six/cover.jpg"
tags: ["walk", "rain", "evening", "rotterdam"]
duration: "03:42"
related_film_slug: "rain-after-six-film"
featured: true
published: true
---
```

### Film example

```yaml
---
title: "Iceland memory film"
slug: "iceland-memory-film"
date: "2026-03-30"
location_name: "Iceland"
duration: "08:24"
intro: "Roads, weather, and quiet intervals between stops."
poster_image: "/video-posters/iceland-memory-film.jpg"
video_url: "https://..."
tags: ["iceland", "road", "weather", "film"]
related_journal_slug: "iceland-roadside-light"
featured: true
---
```

## Editorial rules

- One journal entry does not need to explain everything.
- Prefer sequence over explanation.
- Keep intros short.
- Only add captions when they deepen the entry.
- Let some entries remain almost silent.
- Select fewer, stronger images rather than uploading everything.[web:38][web:145][web:162]

## V1 content recommendations

### Home

- 1 hero image or video
- 4 latest journals
- 2 selected films
- 1 short About teaser

### Launch archive

- 6 to 10 journal entries
- 2 to 4 films
- A mix of larger travel entries and smaller local entries

### Entry sizes

- Small entry: 3–6 photos
- Medium entry: 8–12 photos
- Large entry: 12–20 photos
- Film: 3–10 minutes

This range supports both spontaneous posting and more considered story-building.[cite:1][cite:74]

## Wireframes

## Wireframe A: Home

```text
┌────────────────────────────────────────────────────────────┐
│ LOGO                           Journals  Films  About      │
├────────────────────────────────────────────────────────────┤
│                                                            │
│   [ large hero photo or silent loop video ]               │
│                                                            │
│   A personal visual journal of photos and short films      │
│   from walks, travels, and passing moments.                │
│                                                            │
│   Browse journals          Watch films                     │
│                                                            │
├────────────────────────────────────────────────────────────┤
│ Latest Journals                                             │
│ ┌──────────────┐ ┌──────────────┐                          │
│ │ cover        │ │ cover        │                          │
│ │ title        │ │ title        │                          │
│ │ date / type  │ │ date / type  │                          │
│ └──────────────┘ └──────────────┘                          │
│ ┌──────────────┐ ┌──────────────┐                          │
│ │ cover        │ │ cover        │                          │
│ │ title        │ │ title        │                          │
│ │ date / type  │ │ date / type  │                          │
│ └──────────────┘ └──────────────┘                          │
├────────────────────────────────────────────────────────────┤
│ Selected Films                                              │
│ ┌──────────────────────┐  ┌──────────────────────┐         │
│ │ poster               │  │ poster               │         │
│ │ title / duration     │  │ title / duration     │         │
│ └──────────────────────┘  └──────────────────────┘         │
├────────────────────────────────────────────────────────────┤
│ About teaser                                                │
│ 2–4 lines + link                                            │
├────────────────────────────────────────────────────────────┤
│ Footer                                                      │
└────────────────────────────────────────────────────────────┘
```

## Wireframe B: Journals index

```text
┌────────────────────────────────────────────────────────────┐
│ LOGO                           Journals  Films  About      │
├────────────────────────────────────────────────────────────┤
│ Journals                                                    │
│ Photos and short films from walks, travels, and small      │
│ moments worth keeping.                                     │
│                                                            │
│ [All] [Photo] [Film] [Mixed]   [2026] [2025] [Tags v2]     │
├────────────────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
│ │ cover        │ │ cover        │ │ cover        │         │
│ │ title        │ │ title        │ │ title        │         │
│ │ date / place │ │ date / place │ │ date / place │         │
│ │ type / intro │ │ type / intro │ │ type / intro │         │
│ └──────────────┘ └──────────────┘ └──────────────┘         │
│                                                            │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
│ │ cover        │ │ cover        │ │ cover        │         │
│ │ title        │ │ title        │ │ title        │         │
│ │ date / place │ │ date / place │ │ date / place │         │
│ │ type / intro │ │ type / intro │ │ type / intro │         │
│ └──────────────┘ └──────────────┘ └──────────────┘         │
└────────────────────────────────────────────────────────────┘
```

## Wireframe C: Journal detail

```text
┌────────────────────────────────────────────────────────────┐
│ LOGO                           Journals  Films  About      │
├────────────────────────────────────────────────────────────┤
│ Rain after six                                              │
│ Rotterdam · 18 June 2026 · Mixed                           │
│ A short walk after rain. A few windows, wet pavement,      │
│ and the last light.                                        │
├────────────────────────────────────────────────────────────┤
│ [ full-width image ]                                       │
├────────────────────────────────────────────────────────────┤
│ [ two-image row ]                                          │
├────────────────────────────────────────────────────────────┤
│ [ embedded film block ]                                    │
├────────────────────────────────────────────────────────────┤
│ [ single image ]                                           │
├────────────────────────────────────────────────────────────┤
│ Tags: rain, evening, walk                                  │
│ Previous entry                      Next entry             │
└────────────────────────────────────────────────────────────┘
```

## Claude Code build prompt

Use the following prompt with Claude Code as the starting brief for implementation.

```text
Build a production-quality personal website called “Visual Journal”.

Project type:
- Informational website / portfolio / editorial journal
- Static or statically generated site
- Custom domain ready
- Mobile-first

Core concept:
- This is a personal visual journal of photos and short films.
- It is not a social media feed.
- It is not a commercial photography client portfolio.
- It is not a text-heavy travel blog.
- The site should feel calm, reflective, photo-led, and editorial.
- Primary reference direction: Ollie Holder’s travel portfolio style — large imagery, minimal text, strong visual storytelling, clean layout.

Content philosophy:
- Photos are the main content.
- Video is a first-class content type, not an afterthought.
- Journal entries can be small or large: sometimes 3–5 photos from a local walk, sometimes 12–20 photos from a trip, sometimes a short film, sometimes both.
- Entries should feel curated, quiet, and personal.
- No likes, no comments, no follower UI, no social metrics.

Top-level navigation:
- Home
- Journals
- Films
- About
- Contact optional, can be omitted in V1

Required pages and behavior:
1. Home
- Large hero image or muted looping hero video
- Short concept statement
- Latest journals section (3–6 entries)
- Selected films section (1–3 items)
- About teaser

2. Journals index
- Grid/list of all journal entries
- Each card shows cover image, title, date, optional place, entry type, short intro
- Architect it so filters can be added later (type/year/tag)

3. Journal detail
- Header with title, date, optional place, entry type, optional duration
- 1–3 sentence intro
- Flexible media flow supporting:
  - full-width images
  - two-image rows
  - small grids
  - embedded video blocks
- Previous/next entry navigation
- Optional tags display

4. Films index
- Poster-based grid or list
- Each film card shows poster, title, duration, date

5. Film detail
- Dedicated page
- Video player or embed
- Short description
- Optional related journal link
- Optional still frames below

6. About
- Short personal text about the purpose of the journal
- Do not make it read like a resume or commercial pitch

Design direction:
- Avoid generic AI-looking portfolio aesthetics
- No purple/blue glowing gradients
- No icon-in-colored-circle SaaS patterns
- No centered-template feel everywhere
- Minimal, elegant, visual-first layout
- Left-align most text
- Use generous whitespace
- Keep text sparse
- Strong photography should dominate
- Allow a quiet editorial feeling

Typography:
- Distinctive but restrained display font for headings
- Clean sans-serif body font
- Good readability on mobile

Color:
- Neutral surfaces
- Very restrained accent color if needed
- Must support light and dark mode

Performance and UX:
- Images must be optimized
- Lazy-load off-screen images
- Responsive layout for mobile and desktop
- Keyboard accessible
- Focus states visible
- No autoplay audio
- If hero video autoplays, it must be muted and subtle

Technical direction:
- Prefer Astro or Next.js static export, but plain HTML/CSS/JS is acceptable if simpler
- Use structured content files for journals and films (markdown or JSON)
- Make the architecture easy to expand later

Suggested content model:
Journal entry fields:
- title
- slug
- date
- location_name
- entry_type (photo | film | mixed)
- intro
- cover_image
- tags
- duration optional
- media_blocks
- featured
- published

Film fields:
- title
- slug
- date
- duration
- intro
- poster_image
- video_url
- tags
- related_journal_slug optional

Deliverables:
- Site structure
- Reusable components
- Example content files for at least 3 journal entries and 2 films
- Polished responsive UI
- Clear instructions for adding new journal entries and films
```

## Build order recommendation

1. Define content schema.
2. Build Journals card and Film card components.
3. Build Home page.
4. Build Journals index.
5. Build Journal detail template.
6. Build Films index and Film detail.
7. Build About.
8. Add dark mode.
9. Optimize responsive layout.
10. Add content examples and final polish.

## Acceptance criteria

The project should be considered successful when all of the following are true:

- The site clearly reads as a personal visual journal, not a social platform or client portfolio.[cite:1]
- A user can understand the structure from the top navigation alone.[web:178][web:181]
- Small and large visual entries both feel natural in the system.[cite:1]
- Video feels native to the content model and UI.[cite:74][cite:110]
- Text supports the work without overwhelming it.[cite:1][web:156]
- The visual tone feels closer to Ollie Holder than to a generic photography template.[web:80]
- The site is realistic to build and maintain with Claude Code on a custom domain.[cite:1][web:60][web:67]
