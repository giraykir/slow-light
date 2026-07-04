# Visual Journal

A personal visual journal of photos and short films — a quiet, curated archive of
moments rather than a feed or a client portfolio. Built per the Visual Journal PRD.

It's a **static site, no build step**: plain HTML, one CSS file, a small amount of
vanilla JavaScript, and a single content file. Open it, or drop the folder on any
static host.

There are two sides to it: the **visitor view** (the site itself) and your
**Studio** — a local page for composing and publishing posts without hand-editing
files.

```
visual-journal/
├── index.html          ← the site (header, footer, lightbox, mounts #main)
├── studio.html         ← ★ YOUR authoring tool — compose & publish posts
├── content.json        ← your published posts live here (Studio writes this)
├── css/
│   ├── styles.css      ← all site styling (light + dark)
│   └── studio.css      ← Studio styling
├── js/
│   ├── content.js      ← demo content + site config (hero, about, contact)
│   ├── app.js          ← router + page renderers + lightbox (rarely touched)
│   └── studio.js       ← the Studio logic
├── images/             ← your photos/posters (Studio writes into images/<slug>/)
├── videos/             ← native video clips (Studio writes into videos/<slug>/)
├── netlify.toml        ← deploy config
└── README.md
```

**Where content comes from:** the site shows your posts from `content.json`
**merged on top of** the demo entries in `js/content.js`. The Studio only ever
writes to `content.json`, so the demo content stays put until you delete it
(empty the `JOURNALS` / `FILMS` arrays in `js/content.js` when you're ready).

## Running locally

Run the bundled dev + save server (it serves the site **and** lets the Studio save
posts straight to disk). Don't open the files via `file://` — they use ES modules.

```bash
cd visual-journal
python3 serve.py        # → http://localhost:4321
```

Then open **http://localhost:4321/index.html** (site) or
**http://localhost:4321/studio.html** (to post). Any browser works.

## Posting with the Studio

Open **`http://localhost:4321/studio.html`**. The top-left indicator should say
**“Saving to this folder”** (green) — that means `serve.py` is running and Publish
will write to disk. No folder picker, no permissions.

1. It works like a document (Squarespace-style). Type the **title** and an optional
   one-line **intro**, set date / location / type / tags in the bar, and tuck the
   rest (slug, country, camera, duration, featured, cover override) behind
   **Details ⋯**.
2. **Drop your photos onto the canvas — as many as you like at once.** They land as
   a photo set you can **drag to reorder**; drop more and they're added to the set.
   Each set has a **layout** (Auto / Full / Pairs / Threes / Grid). Use the **“+”
   between blocks** to insert a Note, a Vimeo/YouTube link, a video file, or a
   divider. Drag the **⠿ handle** to reorder blocks.
3. Hit **Publish**. Your photos are written into `images/<slug>/`, clips into
   `videos/<slug>/`, and the entry is prepended to `content.json`.
4. **Preview** on the site. When you're happy, **redeploy** (see Deploying below).

For real short films, paste a **Vimeo/YouTube link** rather than uploading the file
— it keeps the site fast. Use video files only for small clips.

> **Not running `serve.py`?** If you served the folder some other way (e.g. plain
> `http.server`), the indicator says “Publish will download” and Publish instead
> downloads your media + copies the entry JSON for you to paste into
> `content.json`. Running `serve.py` is the easy path.

> `studio.html` is for **local use** — it edits the copy of the project on your
> Mac. It's marked `noindex`; it does nothing useful on the deployed site. After
> publishing locally you still need to redeploy to push changes live.

## Adding a journal entry by hand (the manual way)

You can always skip the Studio and edit content directly. Add an object to the
`journals` array in `content.json` (your posts) — or to the `JOURNALS` array in
`js/content.js` (the demo set). Newest first. Minimum viable entry:

```js
{
  title: "A quiet afternoon",
  slug: "a-quiet-afternoon",        // used in the URL: #/journals/a-quiet-afternoon
  date: "2026-07-02",                // YYYY-MM-DD — drives sorting + prev/next
  location_name: "Delft",            // optional
  entry_type: "photo",               // "photo" | "film" | "mixed"
  intro: "One short line, or omit.", // optional (set to null for a silent entry)
  cover_image: "images/delft/cover.jpg",
  tags: ["walk", "afternoon"],
  published: true,
  media_blocks: [
    { type: "image_full", src: "images/delft/1.jpg", alt: "..." },
  ],
}
```

### Media block reference

Compose each entry from a sequence of blocks — mix them for visual rhythm:

| `type`             | fields                                              | renders as            |
| ------------------ | --------------------------------------------------- | --------------------- |
| `image_full`       | `src`, `alt?`, `caption?`                            | full-width image      |
| `image_pair`       | `images: [{src,alt?}, {src,alt?}]`, `caption?`       | two side-by-side      |
| `image_triptych`   | `images: [ …x3 ]`, `caption?`                        | three across          |
| `gallery_grid`     | `images: [ …n ]`, `caption?`                         | square grid           |
| `video_native`     | `src` (mp4), `poster`, `caption?`                    | poster → HTML5 player |
| `video_embed`      | `provider: "youtube"\|"vimeo"`, `id`, `caption?`     | poster → iframe       |
| `text_note_short`  | `text`                                              | centred quiet note    |
| `divider`          | —                                                   | thin rule             |

All images in entries are click-to-zoom in a keyboard lightbox (← → arrows, Esc).

## Adding a film

Add an object to the `FILMS` array in `js/content.js`:

```js
{
  title: "Evening, slow",
  slug: "evening-slow",
  date: "2026-07-02",
  duration: "04:10",
  location_name: "Delft",
  intro: "A short description.",
  poster_image: "images/films/evening-slow-poster.jpg",
  video_url: "videos/evening-slow.mp4",   // local/remote mp4…
  embed: null,                             // …OR { provider: "vimeo", id: "12345" }
  tags: ["evening", "film"],
  related_journal_slug: "a-quiet-afternoon", // optional cross-link
  featured: true,                          // featured films surface on Home
  stills: ["images/films/evening-1.jpg"],  // optional gallery under the player
}
```

A film and a journal entry can cross-link via `related_film_slug` (on the journal)
and `related_journal_slug` (on the film). A `mixed` entry can also embed the film
inline with a `video_native` / `video_embed` block.

## Images

- The demo ships with seeded **Lorem Picsum** placeholders (real photos, via URL) so
  the layout looks right immediately. Replace them with your own by pointing the
  `src` / `cover_image` / `poster_image` fields at files in `images/`.
- Keep covers landscape (≈3:2) and film posters 16:9 for the tidiest grid.
- Export reasonably sized JP/WebP (long edge ~2000px). Off-screen images already
  `loading="lazy"`.

## Hero

Edit `SITE.hero` in `content.js`. For a muted looping hero film, set
`hero.video` to an mp4 path (it autoplays muted; `hero.image` is the poster).

## Theme

Light/dark follows the OS by default; the header toggle overrides and is
remembered in `localStorage`.

## Deploying (Netlify)

1. Push this folder to a Git repo (or drag-and-drop the folder into Netlify).
2. No build command needed — **publish directory = the project root**.
3. Add your custom domain in Netlify. `netlify.toml` is already set up.

Because routing is hash-based (`#/journals/...`), it works on any static host with
zero rewrite rules.

## Roadmap hooks (already architected)

- Journals index has a working **type filter**; year/tag/place filters slot into the
  same `FILTERS`/`paint()` pattern.
- Content is fully structured, so search, year archives, or a map view can be added
  later without touching the markup.
