# Slow Light — Project Handoff

> Handoff for another LLM/agent to continue. Written 2026-06-29.
> **This folder IS the project** (HTML/CSS/JS + content + media). It was moved here
> from `~/ClaudePlayground/visual-journal` (that location no longer exists — this
> vault folder is now canonical). Edit files here.

---

## TL;DR — current status

A personal photo/film website called **Slow Light** is built and working **locally**.
We are **mid-way through making it live + post-from-anywhere**. The code for online
publishing is finished and tested locally; what remains is account wiring + a live test.

**Done:** site, design system, the "Studio" authoring tool (create/edit/delete posts),
local save server (`serve.py`), GitHub-publishing code, rebrand to "Slow Light".

**Not done yet (the next job):** push this folder to the user's GitHub repo, connect
Netlify (continuous deploy), create a GitHub token, and confirm the live Studio
actually publishes. See **“Next steps”** at the bottom.

---

## What this is

A quiet, editorial personal site for **photos and short films** — per a PRD at
`NAS/4.Creative Projects/Photography/visual-journal-prd.md` (the PRD still calls it
"Visual Journal"; the chosen public name is **Slow Light**, tagline *"Photos and
short films, gathered slowly."*).

- Not a social feed, not a commercial portfolio. Calm, photo-led, minimal text.
- Static site, **no build step**: plain HTML + one CSS file per surface + vanilla JS.
- Two surfaces: the **public site** (`index.html`) and the **Studio** (`studio.html`,
  the owner's authoring tool — not linked publicly).

## Architecture (how it works)

- **`index.html`** = single-page app. A hash router in `js/app.js` renders Home,
  Journals (list + filters), Journal detail, Films, Film detail, About, 404.
- **Content** = `content.json` (the user's posts) merged on top of demo arrays in
  `js/content.js`. The demo `JOURNALS`/`FILMS` arrays are now **empty** — only the
  user's real posts (in `content.json`) show. `SITE` config (title, tagline, hero,
  about, contact) lives in `js/content.js`.
- **Media** lives in `images/<slug>/…` and `videos/<slug>/…`. Cover/photos/posters
  reference these relative paths.
- Hash routing means **no server rewrites needed** on any static host.

### File map
```
index.html        public site shell
studio.html       authoring tool (Journal entry / Film / Posts tabs)
content.json      the user's published posts  ← Studio writes this
serve.py          local dev + save server (Python, no deps)
netlify.toml      deploy config (publish = ".", no build)
css/styles.css    site styling (light + warm-dark)
css/studio.css    Studio styling
js/app.js         site router + page renderers + lightbox
js/content.js     SITE config + (empty) demo JOURNALS/FILMS
js/studio.js      the Studio (create/edit/delete, photo strip, insert menus)
js/github.js      online publishing (browser → GitHub commit)
images/ videos/   media, one folder per post slug
```

## The Studio (`studio.html`) — how the owner posts

Three tabs:
1. **Journal entry** — document-style composer. Title + intro at top, a metabar
   (date/location/type/tags + "Details ⋯" drawer). Below is a **canvas** of blocks.
   - **Drag photos** onto the canvas (any number). Each photo set renders as a large
     single-column "real-size" strip; **drag rows to reorder**, ✕ to remove.
   - **"+" insert points** between blocks AND between photos open a menu:
     Photos / Note / Video link (Vimeo/YouTube) / Video file / Divider. Inserting a
     non-photo *between photos* **splits** the photo set at that point.
   - Layout per photo set: Auto / Full / Pairs / Threes / Grid.
2. **Film** — poster + video (Vimeo/YouTube link or small file) + stills.
3. **Posts** — lists every published post with a thumbnail. **Edit** loads the post
   back into the full composer (text **and** photos — add/remove/reorder, then
   "Save changes"). **Delete** removes the post + its media folder.

### Unified create/edit model (important)
A "photo item" is **either** a freshly-uploaded `File` **or** an existing one on disk
`{ src: "images/…" }`. This lets the *same* editor create and edit. See in
`js/studio.js`: `isFileItem`, `itemPreview`, `buildJournal`/`buildFilm` (which reuse
existing paths and only write new uploads), and `loadEntryIntoEditor` /
`blockFromMedia` (reconstruct the canvas from a saved entry). `editing` (module var)
is set while editing → slug is locked, Publish becomes "Save changes", and removed
photos are pruned on save.

## Two publish paths (this is the key design)

`js/studio.js` detects `ONLINE = hostname is not localhost`.

- **Local (`http://localhost`)** → posts go to **`serve.py`** which writes files +
  updates `content.json` on disk. Endpoints: `POST /api/publish` (write media +
  upsert entry, with optional `prune` to delete removed media), `POST /api/delete`
  (remove entry + its `images/<slug>` & `videos/<slug>`), `GET /api/health`.
  serve.py is HTTP/1.1 + no-cache for html/js/css/json + larger connection backlog
  (a fix for many large images failing to load).
- **Online (the live Netlify site)** → posts commit **straight to GitHub** via
  `js/github.js` (`ghCommit`, browser → GitHub Git Data API: blobs + tree + commit +
  update ref, one commit). Netlify then auto-deploys. No server, no payload limit.
  - Auth: a **fine-grained GitHub token** the owner pastes once per device, stored in
    `localStorage` (`vj-gh-token`). The "Connect to publish" modal (`#gh-modal`) in
    `studio.html` handles this. Repo is hardcoded in `js/github.js`:
    `owner: "giraykir", repo: "slow-light", branch: "main"`.

## Running locally
```bash
cd <this folder>
python3 serve.py            # → http://localhost:4321
# site:   http://localhost:4321/index.html
# studio: http://localhost:4321/studio.html  (Chrome/Edge/Arc)
```
The footer "Studio" link only shows on localhost (hidden on the public site).

## Design system / branding
Follows the user's **Personal Design Language**
(`NAS/System & Automation/Personal Design System`):
- Palette: warm neutral `#F7F4F0` bg / `#242424` ink. Accents in small doses —
  **red `#E86A4A`** (primary buttons, selected/active, links, type labels),
  **green `#7BBF8C`** (success/connected), **yellow `#F6E6A8`** (tags). Warm-dark
  variant for dark mode. All tokens in `css/styles.css :root`.
- Type: **Inter** (UI/body) + **Roboto Slab** (display/headings/titles).
- Name **Slow Light**; About page contact is a "Get in touch" link whose address is
  base64-encoded and assembled only on click (email never shown in page/source).
  Encoded value in `SITE.contact.emailEncoded` (it's `giraykirmizi@gmail.com`).

## Current content
`content.json` holds 5 **test** posts the user made while building (titles like
"wow", "video isi bu", "Insert test", a sample "Rain after six", "A tryout for the
first time"). They chose to keep them for now and tidy later via the Posts tab.
Demo content + 5 mock travel entries were already removed.

---

## NEXT STEPS (resume here)

Goal the user chose: **"post from anywhere, auto-live"** while **keeping this exact
Studio** (not a generic CMS). Online-publish code is done; finish the wiring:

1. **Push this folder to GitHub.** Repo already created: **`giraykir/slow-light`**
   (public, has a README). All files are < 25 MB (biggest is a 2.3 MB mp4; ~69 MB
   total) so GitHub web upload works. User is non-technical → guide them to
   github.com → repo → Add file → Upload files → drag the **contents** of this
   folder (not the folder itself) → Commit. (If >100 files trips it, do `images/`
   first, then the rest.)
2. **Connect Netlify** (user already has a Netlify account): Add new site → Import
   from GitHub → pick `slow-light` → build command empty, publish dir root → Deploy.
   Gives a `*.netlify.app` URL; every future commit auto-deploys.
3. **Create a GitHub fine-grained token**: github.com/settings/tokens → fine-grained →
   repo `slow-light` → **Contents: Read and write**. In the live Studio
   (`<site>/studio.html`), click **Connect to publish** and paste it.
4. **Test the live publish end-to-end** — this path has NOT been run yet (couldn't
   test from the sandbox without the token/repo). Verify: publishing a post commits
   to GitHub, Netlify rebuilds, post appears; editing prunes removed photos; delete
   works. Watch for: GitHub API CORS/permissions, the unicode content.json
   (Turkish chars), and large multi-photo commits.

### Known caveats / untested
- **Online publish/edit/delete is untested live** (logic only). The Git Data API
  flow in `js/github.js` is standard but verify against the real repo.
- Very large single posts (30+ full-size photos at once) create many blobs per
  commit — fine, but slow; the user said they won't post >10 at once.
- The Studio page is publicly reachable at `<site>/studio.html` but is **harmless
  without the token** (can't commit). Not password-protected at the page level.
- Mobile: drag-drop becomes "tap to choose photos" (camera roll); everything else
  works on a phone browser.

## User context (how to work with them)
- **Non-technical, outcome-focused.** When something breaks, **fix it end-to-end**
  and reply **short** — no long step-lists or option menus (they pushed back on that
  explicitly). Give at most the one action they must take.
- They value the custom Studio's UX (the "+" menu, between-photo inserts). Don't
  replace it with a generic CMS.
- Communicates in English + Turkish.
