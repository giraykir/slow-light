/* =============================================================================
   Visual Journal — app
   Hash-router + renderers for Home, Journals, Journal detail, Films,
   Film detail, About. Plus theme toggle, lazy reveal, and a keyboard lightbox.
   No framework, no build step.
   ========================================================================== */
/* Carry this file's ?v= through to content.js, so a publish refreshes the site
   config too. Netlify caches /js/* for four hours regardless of our headers,
   and the version in the URL is the only thing that reliably defeats that. */
const ASSET_V = new URL(import.meta.url).search;
const { SITE, JOURNALS, FILMS } = await import("./content.js" + ASSET_V);

/* ----- tiny DOM helpers ---------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const main = $("#main");
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

/* Newest first (defensive sort by date) */
const byDateDesc = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

/* Content = demo + config from content.js  +  your posts from content.json.
   The Studio (studio.html) writes only to content.json, so the demo content
   in content.js stays untouched until you choose to delete it. */
let journals = [];
let films = [];
async function loadData() {
  let user = { journals: [], films: [] };
  try {
    const res = await fetch("content.json", { cache: "no-store" });
    if (res.ok) {
      const j = await res.json();
      user = { journals: j.journals || [], films: j.films || [] };
    }
  } catch (_) {
    /* no content.json yet — that's fine */
  }
  journals = [...user.journals, ...JOURNALS].filter((j) => j.published !== false).sort(byDateDesc);
  films = [...user.films, ...FILMS].sort(byDateDesc);
}

const journalBySlug = (slug) => journals.find((j) => j.slug === slug);
const filmBySlug = (slug) => films.find((f) => f.slug === slug);

/* ----- formatting ---------------------------------------------------------- */
function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
const typeLabel = (t) => ({ photo: "Photo", film: "Film", mixed: "Mixed" }[t] || "Photo");
const place = (e) => [e.location_name, e.country].filter(Boolean).join(", ");

/* A lazy <img> with width/height-friendly cover behaviour */
function imgTag(src, alt = "", cls = "", { eager = false, zoom = false, crop = null } = {}) {
  if (!src) return "";
  const classes = cls ? `${cls}${zoom ? " zoomable" : ""}` : zoom ? "zoomable" : "";
  const loading = ` loading="${eager ? "eager" : "lazy"}" decoding="async"`;
  const img = (style = "") =>
    `<img src="${esc(src)}" alt="${esc(alt)}"${classes ? ` class="${classes}"` : ""}${style}${loading} />`;

  if (!crop) return img();

  // Match how the Studio previews a crop: scale from a shifted origin, inside a
  // box that clips. Without the clipping wrapper the scaled image overflows its
  // cell and lands on top of neighbouring images and text.
  const z = Number(crop.zoom) || 1;
  const ox = 50 + (Number(crop.offsetX) || 0);
  const oy = 50 + (Number(crop.offsetY) || 0);
  const style = ` style="transform: scale(${z}); transform-origin: ${ox}% ${oy}%;"`;
  return `<span class="crop-box">${img(style)}</span>`;
}

/* =============================================================================
   CARDS
   ========================================================================== */
function journalCard(e) {
  const badgeCls = e.entry_type === "mixed" ? "is-mixed" : e.entry_type === "film" ? "is-film" : "";
  const meta = [fmtDate(e.date), place(e)].filter(Boolean);

  return `
    <a class="card reveal" href="#/journals/${esc(e.slug)}">
      <div class="card-media">
        ${imgTag(e.cover_image, e.title)}
        <span class="card-badge ${badgeCls}"><span class="dot"></span>${typeLabel(e.entry_type)}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(e.title)}</h3>
        <p class="card-meta">${meta.map(esc).join('<span class="sep">·</span>')}</p>
        ${e.intro ? `<p class="card-intro">${esc(e.intro)}</p>` : ""}
      </div>
    </a>`;
}

function filmCard(f) {
  const meta = [fmtDate(f.date), f.location_name].filter(Boolean);
  return `
    <a class="card film-card reveal" href="#/films/${esc(f.slug)}">
      <div class="card-media">
        ${imgTag(f.poster_image, f.title)}
        <span class="play"><span></span></span>
        ${f.duration ? `<span class="card-duration">${esc(f.duration)}</span>` : ""}
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(f.title)}</h3>
        <p class="card-meta">${meta.map(esc).join('<span class="sep">·</span>')}</p>
      </div>
    </a>`;
}

/* =============================================================================
   PAGE: HOME
   ========================================================================== */
function renderHome() {
  const latest = journals.slice(0, 4);
  const selFilms = films.filter((f) => f.featured).slice(0, 2);
  const filmsToShow = selFilms.length ? selFilms : films.slice(0, 2);

  // Use the latest journal's cover image as hero, or fallback to configured hero
  const latestJournal = journals[0];
  const heroImage = latestJournal?.cover_image || SITE.hero.image;

  const heroMedia = SITE.hero.video
    ? `<video autoplay muted loop playsinline poster="${esc(heroImage)}"><source src="${esc(SITE.hero.video)}" type="video/mp4" /></video>`
    : imgTag(heroImage, "", "", { eager: true });

  // CTAs: if there's a latest journal, show "Read latest" + "Browse all", otherwise show generic
  const heroCTAs = latestJournal
    ? `<a class="btn" href="#/journals/${esc(latestJournal.slug)}">Read latest <span class="arr">→</span></a>
       <a class="btn" href="#/journals">Browse journals <span class="arr">→</span></a>`
    : `<a class="btn" href="#/journals">Browse journals <span class="arr">→</span></a>
       <a class="btn" href="#/films">Watch films <span class="arr">→</span></a>`;

  main.innerHTML = `
    <section class="hero">
      <div class="hero-media">${heroMedia}</div>
      <div class="hero-copy">
        <div class="wrap">
          <h1 class="hero-headline">${esc(SITE.hero.headline)}</h1>
          <p class="hero-support">${esc(SITE.hero.support)}</p>
          <div class="hero-cta">
            ${heroCTAs}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <h2 class="section-title">Latest journals</h2>
          <a class="section-link" href="#/journals">All journals <span class="arr">→</span></a>
        </div>
        <div class="grid-journals is-home">
          ${latest.map(journalCard).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <h2 class="section-title">Selected films</h2>
          <a class="section-link" href="#/films">All films <span class="arr">→</span></a>
        </div>
        <div class="grid-films">
          ${filmsToShow.map(filmCard).join("")}
        </div>
      </div>
    </section>

    <section class="about-teaser">
      <div class="wrap about-teaser-inner">
        <p class="eyebrow">About</p>
        <div>
          <p class="lead">${esc(SITE.about.teaser)}</p>
          <a class="more" href="#/about">More about this journal <span class="arr">→</span></a>
        </div>
      </div>
    </section>
  `;
}

/* =============================================================================
   PAGE: JOURNALS INDEX  (with type filter — architected for year/tag later)
   ========================================================================== */
const FILTERS = [
  { key: "all", label: "All" },
  { key: "photo", label: "Photo" },
  { key: "film", label: "Film" },
  { key: "mixed", label: "Mixed" },
];
let activeFilter = "all";

function renderJournals() {
  main.innerHTML = `
    <div class="wrap page">
      <div class="page-head">
        <p class="eyebrow">Archive</p>
        <h1 class="page-title">Journals</h1>
        <p class="page-intro">Photos and short films from walks, travels, and small moments worth keeping.</p>
      </div>
      <div class="grid-journals" id="journal-grid"></div>
    </div>
  `;

  const grid = $("#journal-grid");

  // Show all journals without filtering
  const list = journals;
  grid.innerHTML = list.length ? list.map(journalCard).join("") : `<p class="empty">Nothing here yet.</p>`;
  observeReveals(grid);
}

/* =============================================================================
   MEDIA BLOCKS (journal detail)
   ========================================================================== */
function renderBlock(b) {
  switch (b.type) {
    case "image_full":
    case "image_single":
      return `<figure class="b-full">${imgTag(b.src, b.alt, "", { zoom: true, crop: b.crop })}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;

    case "image_pair":
      return `<figure class="b-pair">${b.images.map((i) => imgTag(i.src, i.alt, "", { zoom: true, crop: i.crop })).join("")}${cap(b)}</figure>`;

    case "image_triptych":
      return `<figure class="b-triptych">${b.images.map((i) => imgTag(i.src, i.alt, "", { zoom: true, crop: i.crop })).join("")}${cap(b)}</figure>`;

    case "gallery_grid":
      return `<figure class="b-grid">${b.images.map((i) => `<span class="cell">${imgTag(i.src, i.alt, "", { zoom: true })}</span>`).join("")}${cap(b)}</figure>`;

    case "image_offset_pair":
      return `<figure class="b-offset">
        <div class="large">${imgTag(b.large, b.alt_large || "", "", { zoom: true })}</div>
        <div class="small">${imgTag(b.small, b.alt_small || "", "", { zoom: true })}</div>
        ${cap(b)}
      </figure>`;

    case "image_detail_grid":
      return `<figure class="b-detail-grid" data-count="${b.images.length}">${b.images.map((i) => `<span class="cell">${imgTag(i.src, i.alt, "", { zoom: true, crop: i.crop })}</span>`).join("")}${cap(b)}</figure>`;

    case "text_note_short":
      // A short line reads best centred and narrow, like a pull quote. A real
      // paragraph in that same 34ch column turns into a tall thin ribbon, so
      // give it the width of the photos instead.
      return `<p class="b-note${(b.text || "").length > 110 ? " is-long" : ""}">${esc(b.text)}</p>`;

    case "divider":
      return `<hr class="b-divider" />`;

    case "video_native":
      return videoBlock({ src: b.src, poster: b.poster, caption: b.caption });

    case "video_embed":
      return videoBlock({ embed: { provider: b.provider, id: b.id }, caption: b.caption });

    default:
      return "";
  }
}
const cap = (b) => (b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : "");

/* A poster-first video block. Clicking the poster swaps in the real player.
   If no source is provided (demo), it shows a gentle "no source yet" note. */
function videoBlock({ src, poster, embed, caption }) {
  const id = "v" + Math.random().toString(36).slice(2, 9);
  const hasSource = Boolean(src || (embed && embed.id));
  return `
    <figure class="video-block" data-video="${id}">
      <button class="video-poster" type="button" aria-label="Play video"${hasSource ? "" : " disabled"}>
        ${imgTag(poster, caption || "Video", "", { })}
        <span class="play-big"></span>
        ${hasSource ? "" : `<span class="video-missing">No video source set yet — add one in content.js</span>`}
      </button>
      ${caption ? `<figcaption class="block-caption">${esc(caption)}</figcaption>` : ""}
    </figure>`;
}

/* =============================================================================
   PAGE: JOURNAL DETAIL
   ========================================================================== */
function renderJournalDetail(slug) {
  const e = journalBySlug(slug);
  if (!e) return renderNotFound("That journal entry could not be found.");

  // prev/next within the sorted archive (newest first)
  const idx = journals.findIndex((j) => j.slug === slug);
  const newer = journals[idx - 1]; // earlier in array = newer date
  const older = journals[idx + 1];

  const metaBits = [
    place(e),
    fmtDate(e.date),
    `<span class="type">${typeLabel(e.entry_type)}</span>`,
    e.duration ? `${esc(e.duration)}` : null,
  ].filter(Boolean);

  const relFilm = e.related_film_slug && filmBySlug(e.related_film_slug);

  main.innerHTML = `
    <article class="wrap entry">
      <header class="entry-head">
        <a class="back-link" href="#/journals"><span class="arr">←</span> Journals</a>
        <h1 class="entry-title">${esc(e.title)}</h1>
        <p class="entry-meta">${metaBits.join('<span class="sep">·</span>')}</p>
        ${e.intro ? `<p class="entry-intro">${esc(e.intro)}</p>` : ""}
      </header>

      <div class="flow">
        ${(e.media_blocks || []).map(renderBlock).join("")}
      </div>

      <footer class="entry-foot">
        ${relFilm ? `<a class="related-film" href="#/films/${esc(relFilm.slug)}">Watch the film — ${esc(relFilm.title)} <span class="arr">→</span></a>` : ""}
        ${e.tags?.length ? `<div class="tags">${e.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
        <nav class="prevnext" aria-label="Between entries">
          ${
            older
              ? `<a class="prev" href="#/journals/${esc(older.slug)}"><span class="lbl">← Previous</span><span class="ttl">${esc(older.title)}</span></a>`
              : `<span class="prev disabled"><span class="lbl">← Previous</span><span class="ttl">—</span></span>`
          }
          ${
            newer
              ? `<a class="next" href="#/journals/${esc(newer.slug)}"><span class="lbl">Next →</span><span class="ttl">${esc(newer.title)}</span></a>`
              : `<span class="next disabled"><span class="lbl">Next →</span><span class="ttl">—</span></span>`
          }
        </nav>
      </footer>
    </article>
  `;

  wireVideoBlocks(e.media_blocks || []);
  collectZoomImages();
}

/* Re-wire video posters by reading the matching block objects in order. */
function wireVideoBlocks(blocks) {
  const videoBlocks = $$(".video-block");
  const sources = blocks.filter((b) => b.type === "video_native" || b.type === "video_embed");
  videoBlocks.forEach((fig, i) => {
    const b = sources[i];
    const btn = $(".video-poster", fig);
    if (!btn || !b) return;
    btn.addEventListener("click", () => {
      let playerHTML = "";
      if (b.type === "video_native" && b.src) {
        playerHTML = `<video controls autoplay playsinline poster="${esc(b.poster || "")}"><source src="${esc(b.src)}" type="video/mp4" /></video>`;
      } else if (b.type === "video_embed" && b.id) {
        const url =
          b.provider === "vimeo"
            ? `https://player.vimeo.com/video/${encodeURIComponent(b.id)}?autoplay=1`
            : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.id)}?autoplay=1&rel=0`;
        playerHTML = `<iframe src="${url}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      }
      if (playerHTML) {
        const cap = $("figcaption", fig);
        fig.innerHTML = playerHTML + (cap ? cap.outerHTML : "");
      }
    });
  });
}

/* =============================================================================
   PAGE: FILMS INDEX
   ========================================================================== */
function renderFilms() {
  main.innerHTML = `
    <div class="wrap page">
      <div class="page-head">
        <p class="eyebrow">Archive</p>
        <h1 class="page-title">Films</h1>
        <p class="page-intro">Short films — the same quiet world as the journals, moving.</p>
      </div>
      <div class="grid-films">
        ${films.length ? films.map(filmCard).join("") : `<p class="empty">No films yet.</p>`}
      </div>
    </div>
  `;
}

/* =============================================================================
   PAGE: FILM DETAIL
   ========================================================================== */
function renderFilmDetail(slug) {
  const f = filmBySlug(slug);
  if (!f) return renderNotFound("That film could not be found.");

  const rel = f.related_journal_slug && journalBySlug(f.related_journal_slug);
  const meta = [f.location_name, fmtDate(f.date), f.duration].filter(Boolean);

  let player;
  if (f.video_url) {
    player = `<video controls playsinline poster="${esc(f.poster_image)}"><source src="${esc(f.video_url)}" type="video/mp4" /></video>`;
  } else if (f.embed && f.embed.id) {
    const url =
      f.embed.provider === "vimeo"
        ? `https://player.vimeo.com/video/${encodeURIComponent(f.embed.id)}`
        : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(f.embed.id)}?rel=0`;
    player = `<iframe src="${url}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    player = `<button class="video-poster" type="button" disabled>${imgTag(f.poster_image, f.title)}<span class="play-big"></span><span class="video-missing">No video source set yet — add video_url or embed in content.js</span></button>`;
  }

  main.innerHTML = `
    <div class="wrap entry film-detail">
      <a class="back-link" href="#/films"><span class="arr">←</span> Films</a>
      <div class="player">${player}</div>
      <div class="film-info">
        <h1 class="entry-title" style="font-size:clamp(1.8rem,5vw,3rem)">${esc(f.title)}</h1>
        <p class="entry-meta">${meta.map(esc).join('<span class="sep">·</span>')}</p>
        ${f.intro ? `<p class="film-desc">${esc(f.intro)}</p>` : ""}
        ${rel ? `<a class="related-film" href="#/journals/${esc(rel.slug)}">See the journal — ${esc(rel.title)} <span class="arr">→</span></a>` : ""}
        ${f.tags?.length ? `<div class="tags">${f.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
      </div>
      ${
        f.stills?.length
          ? `<section class="stills">
               <div class="section-head"><h2 class="section-title">Stills</h2></div>
               <div class="stills-grid">${f.stills.map((s) => imgTag(s, f.title + " still", "", { zoom: true })).join("")}</div>
             </section>`
          : ""
      }
    </div>
  `;
  collectZoomImages();
}

/* =============================================================================
   PAGE: ABOUT
   ========================================================================== */
function renderAbout() {
  const aboutImage = SITE.about.image
    ? `<div class="about-image">${imgTag(SITE.about.image, "About", "", { eager: true })}</div>`
    : "";

  const paragraphs = (SITE.about.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join("");
  const list = (SITE.about.list || []).map(item =>
    `<li><b>${esc(item.title)}</b><span>${esc(item.description)}</span></li>`
  ).join("");

  main.innerHTML = `
    <div class="wrap page about-page">
      <p class="eyebrow">About</p>
      <h1 class="lead">${esc(SITE.about.teaser)}</h1>
      ${aboutImage}
      ${paragraphs}
      <ul class="about-list">
        ${list}
      </ul>
      <p>Say hello: <a class="inline" id="contact-link" href="#" rel="nofollow">Get in touch</a></p>
    </div>
  `;
  // Assemble the mailto only on click, from the encoded address — the raw email
  // is never in the page text or static source.
  const contact = $("#contact-link");
  if (contact) {
    contact.addEventListener("click", (e) => {
      e.preventDefault();
      try { window.location.href = "mailto:" + atob(SITE.contact.emailEncoded); } catch (_) {}
    });
  }
}

/* =============================================================================
   NOT FOUND
   ========================================================================== */
function renderNotFound(msg = "Page not found.") {
  main.innerHTML = `
    <div class="wrap page about-page">
      <h1 class="page-title">Not here</h1>
      <p class="page-intro">${esc(msg)}</p>
      <p style="margin-top:1.4rem"><a class="more" href="#/" style="color:var(--accent)">Back home →</a></p>
    </div>
  `;
}

/* =============================================================================
   LIGHTBOX  (keyboard-friendly image viewer)
   ========================================================================== */
const lb = {
  el: $("#lightbox"),
  img: $(".lb-img"),
  cap: $(".lb-caption"),
  counter: $(".lb-counter"),
  list: [],
  i: 0,
};

function collectZoomImages() {
  lb.list = $$("img.zoomable").map((el) => ({ src: el.currentSrc || el.src, alt: el.alt }));
  $$("img.zoomable").forEach((el, i) => {
    el.onclick = () => openLightbox(i);
  });
}

function openLightbox(i) {
  lb.i = i;
  paintLightbox();
  lb.el.classList.add("is-open");
  lb.el.removeAttribute("aria-hidden"); // Remove instead of setting to false
  document.body.style.overflow = "hidden";
  $(".lb-close", lb.el).focus();
}
function closeLightbox() {
  lb.el.classList.remove("is-open");
  lb.el.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function paintLightbox() {
  const item = lb.list[lb.i];
  if (!item) return;
  lb.img.src = item.src;
  lb.img.alt = item.alt || "";
  lb.cap.textContent = item.alt || "";
  lb.cap.style.display = item.alt ? "" : "none";
  lb.counter.textContent = lb.list.length > 1 ? `${lb.i + 1} / ${lb.list.length}` : "";
}
function lbStep(d) {
  if (!lb.list.length) return;
  lb.i = (lb.i + d + lb.list.length) % lb.list.length;
  paintLightbox();
}

$(".lb-close", lb.el).addEventListener("click", closeLightbox);
$(".lb-prev", lb.el).addEventListener("click", () => lbStep(-1));
$(".lb-next", lb.el).addEventListener("click", () => lbStep(1));
lb.el.addEventListener("click", (e) => { if (e.target === lb.el) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (!lb.el.classList.contains("is-open")) return;
  if (e.key === "Escape") closeLightbox();
  else if (e.key === "ArrowLeft") lbStep(-1);
  else if (e.key === "ArrowRight") lbStep(1);
});

/* =============================================================================
   REVEAL ON SCROLL
   ========================================================================== */
let revealObserver;
function observeReveals(root = document) {
  if (!("IntersectionObserver" in window)) {
    $$(".reveal", root).forEach((el) => el.classList.add("is-in"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            revealObserver.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
  }
  $$(".reveal", root).forEach((el) => revealObserver.observe(el));
}

/* =============================================================================
   THEME
   ========================================================================== */
const root = document.documentElement;
const THEME_KEY = "vj-theme";
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  else root.setAttribute("data-theme", "auto");
}
function currentEffectiveTheme() {
  const t = root.getAttribute("data-theme");
  if (t === "auto") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return t;
}
$("#theme-toggle").addEventListener("click", () => {
  const next = currentEffectiveTheme() === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
});

/* =============================================================================
   ROUTER
   ========================================================================== */
function setActiveNav(section) {
  $$(".site-nav a[data-nav]").forEach((a) =>
    a.classList.toggle("is-active", a.dataset.nav === section)
  );
}

function route() {
  const hash = location.hash.replace(/^#\/?/, ""); // "", "journals", "journals/slug"
  const [section, slug] = hash.split("/");

  switch (section) {
    case "":
    case undefined:
      renderHome(); setActiveNav("home"); break;
    case "journals":
      if (slug) { renderJournalDetail(slug); }
      else { renderJournals(); }
      setActiveNav("journals"); break;
    case "films":
      if (slug) { renderFilmDetail(slug); }
      else { renderFilms(); }
      setActiveNav("films"); break;
    case "about":
      renderAbout(); setActiveNav("about"); break;
    default:
      renderNotFound(); setActiveNav(null);
  }

  // post-render housekeeping
  closeLightbox();
  collectZoomImages();
  observeReveals(main);
  // scroll to top on navigation (but not when only the hash query changes)
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  main.focus({ preventScroll: true });
}

/* =============================================================================
   BOOT
   ========================================================================== */
async function boot() {
  initTheme();
  $("#footer-tagline").textContent = SITE.tagline;
  document.title = SITE.title;

  // Show the Studio link only when running locally — the authoring tool needs
  // serve.py, so it's meaningless (and hidden) on the deployed public site.
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".local")) {
    $("#studio-link")?.classList.remove("is-hidden");
  }

  // header shadow on scroll
  const header = $("#site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  await loadData();

  window.addEventListener("hashchange", route);
  route();
}
boot();
