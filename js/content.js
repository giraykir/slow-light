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

export const JOURNALS = [
  {
    title: "Summer walk in Amsterdam",
    slug: "summer-walk-amsterdam",
    date: "2026-07-03",
    year: 2026,
    location_name: "Amsterdam",
    country: "Netherlands",
    entry_type: "photo",
    intro: "Canals reflecting afternoon light, bicycles everywhere, tourists and locals sharing the streets.",
    cover_image: "https://picsum.photos/seed/amsterdam/1200/800",
    tags: ["walk", "summer", "amsterdam", "canals"],
    published: true,
    media_blocks: [
      { type: "image_single", src: "https://picsum.photos/seed/amsterdam1/1200/800" },
      { type: "text_note_short", text: "The canals look different every hour. Morning mist, afternoon sun, evening gold." },
      { type: "image_pair", images: [
        { src: "https://picsum.photos/seed/amsterdam2/1200/800" },
        { src: "https://picsum.photos/seed/amsterdam3/800/1200" }
      ]},
      { type: "image_triptych", images: [
        { src: "https://picsum.photos/seed/amsterdam4/1200/900" },
        { src: "https://picsum.photos/seed/amsterdam5/1200/900" },
        { src: "https://picsum.photos/seed/amsterdam6/1200/900" }
      ]}
    ]
  },
  {
    title: "Morning coffee ritual",
    slug: "morning-coffee-ritual",
    date: "2026-07-02",
    year: 2026,
    location_name: "Rotterdam",
    entry_type: "photo",
    intro: "Same café, same corner seat, same order. The ritual makes the day predictable.",
    cover_image: "https://picsum.photos/seed/coffee/1200/800",
    tags: ["morning", "coffee", "routine"],
    published: true,
    media_blocks: [
      { type: "image_single", src: "https://picsum.photos/seed/coffee1/1200/800" },
      { type: "text_note_short", text: "8:15am, every weekday. The barista knows before I order." },
      { type: "image_detail_grid", images: [
        { src: "https://picsum.photos/seed/coffee2/800/800" },
        { src: "https://picsum.photos/seed/coffee3/800/800" },
        { src: "https://picsum.photos/seed/coffee4/800/800" }
      ]}
    ]
  },
  {
    title: "Beach day in Scheveningen",
    slug: "beach-day-scheveningen",
    date: "2026-07-01",
    year: 2026,
    location_name: "Scheveningen",
    country: "Netherlands",
    entry_type: "mixed",
    intro: "Rare sunny day. Everyone came out. The beach was crowded but the water was perfect.",
    cover_image: "https://picsum.photos/seed/beach/1200/800",
    tags: ["beach", "summer", "scheveningen"],
    duration: "02:15",
    published: true,
    media_blocks: [
      { type: "image_single", src: "https://picsum.photos/seed/beach1/1200/800" },
      { type: "video_embed", provider: "youtube", id: "dQw4w9WgXcQ" },
      { type: "image_pair", images: [
        { src: "https://picsum.photos/seed/beach2/1200/800" },
        { src: "https://picsum.photos/seed/beach3/800/1200" }
      ]},
      { type: "text_note_short", text: "The North Sea is never warm, but today it was bearable." }
    ]
  },
  {
    title: "Evening light through windows",
    slug: "evening-light-windows",
    date: "2026-06-30",
    year: 2026,
    location_name: "Rotterdam",
    entry_type: "photo",
    intro: "That magic hour when the sun hits the buildings just right and everything glows.",
    cover_image: "https://picsum.photos/seed/evening/1200/800",
    tags: ["evening", "light", "architecture"],
    published: true,
    media_blocks: [
      { type: "image_triptych", images: [
        { src: "https://picsum.photos/seed/evening1/1200/900" },
        { src: "https://picsum.photos/seed/evening2/1200/900" },
        { src: "https://picsum.photos/seed/evening3/1200/900" }
      ]},
      { type: "text_note_short", text: "Between 7pm and 8pm, for about 20 minutes. Then it's gone." },
      { type: "image_single", src: "https://picsum.photos/seed/evening4/1200/800" }
    ]
  },
  {
    title: "Rainy train ride",
    slug: "rainy-train-ride",
    date: "2026-06-29",
    year: 2026,
    location_name: "Utrecht",
    entry_type: "photo",
    intro: "Droplets racing across the window, landscapes blurred, everyone silent and reading.",
    cover_image: "https://picsum.photos/seed/train/1200/800",
    tags: ["rain", "train", "travel"],
    published: true,
    media_blocks: [
      { type: "image_single", src: "https://picsum.photos/seed/train1/1200/800" },
      { type: "image_pair", images: [
        { src: "https://picsum.photos/seed/train2/1200/800" },
        { src: "https://picsum.photos/seed/train3/1200/800" }
      ]},
      { type: "text_note_short", text: "The rhythm of rain on glass, the slight sway of the carriage." }
    ]
  },
  {
    title: "Market morning",
    slug: "market-morning",
    date: "2026-06-28",
    year: 2026,
    location_name: "Rotterdam",
    entry_type: "photo",
    intro: "Saturday market. Flowers, cheese, bread, vegetables. Everyone moving with purpose.",
    cover_image: "https://picsum.photos/seed/market/1200/800",
    tags: ["market", "saturday", "rotterdam"],
    published: true,
    media_blocks: [
      { type: "gallery_grid", images: [
        { src: "https://picsum.photos/seed/market1/800/800" },
        { src: "https://picsum.photos/seed/market2/800/800" },
        { src: "https://picsum.photos/seed/market3/800/800" },
        { src: "https://picsum.photos/seed/market4/800/800" },
        { src: "https://picsum.photos/seed/market5/800/800" },
        { src: "https://picsum.photos/seed/market6/800/800" }
      ]},
      { type: "text_note_short", text: "By 11am most of the good stuff is gone. Come early." }
    ]
  }
];

export const FILMS = [
  {
    title: "Slow afternoon in Rotterdam",
    slug: "slow-afternoon-rotterdam",
    date: "2026-07-01",
    location_name: "Rotterdam",
    intro: "Nothing happens, then light changes, then nothing again. Just the way I like it.",
    poster_image: "https://picsum.photos/seed/film1/1600/900",
    duration: "04:30",
    embed: { provider: "vimeo", id: "76979871" },
    tags: ["rotterdam", "slow", "light"],
    featured: true
  },
  {
    title: "Walking through fog",
    slug: "walking-through-fog",
    date: "2026-06-25",
    location_name: "Delft",
    intro: "Early morning fog, empty streets, footsteps echoing.",
    poster_image: "https://picsum.photos/seed/film2/1600/900",
    duration: "03:15",
    embed: { provider: "youtube", id: "dQw4w9WgXcQ" },
    tags: ["fog", "morning", "delft"]
  }
];
