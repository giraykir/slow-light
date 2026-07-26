/* =============================================================================
   Slow Light — site config + content
   -----------------------------------------------------------------------------
   SITE        = your identity: title, tagline, hero, about, contact (edit here).
   JOURNALS /
   FILMS       = published from the Studio into content.json. These demo arrays
                 are intentionally EMPTY so the site shows only your own posts.

   See README.md for the field + media-block reference if you ever hand-edit.
   ========================================================================== */

export const SITE = {
  title: "Slow Light",
  tagline: "Photos and short films, gathered slowly.",
  hero: {
    // The big home image. Point this at any photo you like.
    image: "images/a-tryout-for-the-first-time/01-dscf0064.jpg",
    // For a muted, silent loop instead, set `video` to an mp4 path (image = poster).
    video: null,
    headline: "Slow Light",
    support: "Photos and short films, gathered slowly.",
  },
  about: {
    teaser: "Photographs and short films, kept the way you'd keep a notebook. Sometimes a whole trip. Sometimes one walk after rain.",
    // Photo of you and YoYo!
    image: "images/about/giray-and-yoyo.jpg",
    // About paragraphs
    paragraphs: [
      "Hi, I'm Giray. I live in Rotterdam and lead design for a living. That work is mostly screens and meetings, so this is the opposite: what I see when I'm outside with a camera.",
      "Some entries are whole trips. Others are three frames from a Sunday, or two minutes of water doing not much. The dog in the photo is YoYo. She's usually along, and she finds the good light before I do.",
      "There are no likes here, no comments, nothing to follow. If something feels worth keeping, it goes up. If not, it stays on the card. That's the whole system."
    ],
    // What this site contains
    list: [
      { title: "Photos", description: "Walks, travel, weather, streets, and whatever the light was doing." },
      { title: "Films", description: "Short pieces, three to ten minutes, from the same places." },
      { title: "Pace", description: "Slow. Posted when something is worth keeping, not on a schedule." }
    ]
  },
  contact: {
    // Email is base64-encoded and only assembled on click, so the raw address
    // is never shown on the page or sitting in the source for bots to grab.
    // To change it: run  printf '%s' 'you@example.com' | base64
    emailEncoded: "Z2lyYXlraXJtaXppQGdtYWlsLmNvbQ==",
  },
};

export const JOURNALS = [];

export const FILMS = [];
