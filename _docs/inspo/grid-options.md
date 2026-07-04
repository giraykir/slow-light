# Grid Layout Options for Slow Light

**[→ Open Visual Mockups (HTML)](grid-mockups.html)** — See all 4 options with your actual photos

## 🎨 Design Direction (Based on Sam Kolder)
- **Dark background** with animated noise/grain texture
- **Bold, clean typography** (similar to Sam's cinematic style)
- **Video/photo preview on hover** — creates movement
- **Keep our current card structure** (title + intro + metadata) — better than Sam's minimal approach
- **Mix of dark + warm neutral accents** from our original palette

---

## 📐 Grid Options

### **Option A: Uniform Grid (Clean Rhythm)**
```
┌────────┬────────┬────────┐
│        │        │        │
│  Card  │  Card  │  Card  │
│   1    │   2    │   3    │
└────────┴────────┴────────┘
┌────────┬────────┬────────┐
│        │        │        │
│  Card  │  Card  │  Card  │
│   4    │   5    │   6    │
└────────┴────────┴────────┘
```

**What it is:**
- All cards same size (like Peter McKinnon)
- 3 columns on desktop, 2 on tablet, 1 on mobile
- Each card = 3:2 or 4:3 aspect ratio
- Creates clean, predictable rhythm
- Video preview plays on hover

**Pros:**
- Very clean, professional
- Easy to scan
- No visual chaos
- Works perfectly with our current card design

**Cons:**
- Less dynamic than mixed sizes
- Could feel repetitive with many entries

---

### **Option B: Featured + Uniform (Editorial Mix)**
```
┌─────────────────┬────────┐
│                 │        │
│                 │  Card  │
│   FEATURED      │   2    │
│   (2× width)    ├────────┤
│                 │        │
│                 │  Card  │
│                 │   3    │
└─────────────────┴────────┘
┌────────┬────────┬────────┐
│        │        │        │
│  Card  │  Card  │  Card  │
│   4    │   5    │   6    │
└────────┴────────┴────────┘
```

**What it is:**
- Occasional featured post = 2× width (every 4-6 posts)
- Rest = uniform grid
- Featured posts you manually mark (like "Osaka, December" or "Saturday in the park")
- Most entries stay uniform

**Pros:**
- Adds hierarchy without chaos
- Highlights your best work
- Still mostly predictable
- More visual interest than Option A

**Cons:**
- Needs careful curation (which posts are featured)
- Slightly more complex layout

---

### **Option C: Alternating Rows (Rhythm Variation)**
```
┌────────┬────────┬────────┐
│        │        │        │
│  Card  │  Card  │  Card  │  ← Row 1: 3 cards
│   1    │   2    │   3    │
└────────┴────────┴────────┘
┌─────────────────┬─────────────────┐
│                 │                 │
│   Card 4        │   Card 5        │  ← Row 2: 2 wider cards
│   (wider)       │   (wider)       │
└─────────────────┴─────────────────┘
┌────────┬────────┬────────┐
│        │        │        │
│  Card  │  Card  │  Card  │  ← Row 3: 3 cards
│   6    │   7    │   8    │
└────────┴────────┴────────┘
```

**What it is:**
- Alternating pattern: 3 cards → 2 cards → 3 cards → 2 cards
- Creates rhythm through repetition
- Not random, predictable pattern
- All cards maintain aspect ratio

**Pros:**
- More dynamic than uniform
- Still predictable (not chaotic)
- Creates visual breathing room
- Good for long scrolling

**Cons:**
- Pattern might feel forced
- Need enough content to see the rhythm

---

### **Option D: Masonry (Natural Heights)**
```
┌────────┐ ┌────────┐ ┌────────┐
│        │ │        │ │        │
│  Card  │ │  Card  │ │ Card 3 │
│   1    │ │   2    │ │ (tall) │
│        │ └────────┘ │        │
└────────┘            │        │
┌────────┐ ┌────────┐ │        │
│        │ │  Card  │ └────────┘
│  Card  │ │   4    │
│   5    │ │        │
│ (short)│ └────────┘
└────────┘
```

**What it is:**
- Each card keeps natural height based on cover image
- 3 columns, varying heights
- Like Pinterest or Unsplash
- No cropping of cover images

**Pros:**
- Respects original photo proportions
- Organic, editorial feel
- Good for varied content
- Visually interesting

**Cons:**
- Can feel chaotic if photos are wildly different sizes
- Harder to control visual rhythm
- Text metadata at different vertical positions

---

## 🎯 My Recommendation: **Option B (Featured + Uniform)**

**Why:**
- Keeps the clean rhythm you liked (6-image grid)
- Adds hierarchy for your best work
- Not chaotic (only occasional featured)
- Works perfectly with hover video previews
- Easy to implement with your current card system
- Fits Sam Kolder's "professional but dynamic" aesthetic

**How it works:**
- You mark 2-3 entries as `"featured": true` in content.json
- Homepage shows: Featured → 3 uniform → 3 uniform → Featured → etc.
- Featured cards = 2× width, show larger preview
- Hover animation works on all cards (featured or not)

---

## 🎬 Hover Animation Options

### **Animation A: Video Preview (Sam Kolder style)**
- Hover = play short video clip (5-10 seconds)
- Works for entries with video
- Photo-only entries: cycle through 3-4 photos (0.5s each)

### **Animation B: Photo Cycle**
- Hover = cycle through first 3 images from the entry
- Creates movement without video
- Simpler to implement

### **Animation C: Zoom + Fade**
- Hover = subtle zoom on cover image (1.05×)
- Fade in title overlay
- Simplest, most elegant

---

## 📋 Next Steps

**Choose your grid:**
1. Option A (Uniform)
2. Option B (Featured + Uniform) ← **Recommended**
3. Option C (Alternating)
4. Option D (Masonry)

**Choose your hover animation:**
- A (Video preview)
- B (Photo cycle) ← **Easiest to start**
- C (Zoom + fade)

Then I'll build:
1. Dark theme with animated noise background
2. Your chosen grid layout
3. Your chosen hover effect
4. Sam Kolder-inspired typography
5. Keep our current card metadata (title/intro/date/location)

---

**Last updated:** 2026-06-30
