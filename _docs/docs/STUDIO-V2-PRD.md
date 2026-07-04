# Studio v2 Product Requirements Document

**Project:** Slow Light Visual Journal  
**Feature:** Studio Authoring Tool v2  
**Date:** 2026-06-30  
**Status:** Planning Phase

---

## Overview

Redesign the Studio authoring experience to support flexible, dynamic journal layouts with intuitive content arrangement and fine-grained control over image presentation.

### Goals
- Enable creation of visually dynamic journal entries
- Separate content gathering from layout decisions
- Provide fine-grained crop control without overwhelming the user
- Support mobile upload workflow (iPhone → Studio)
- Maintain simplicity: focus on most-used features for v1

---

## Design Principles

1. **Two-phase workflow:** Gather content first, arrange second
2. **Smart defaults:** Auto-arrange on load, then tweak
3. **Progressive disclosure:** Controls appear on hover, not always visible
4. **Flexibility without complexity:** 3 core aspect ratios, not 5
5. **No hidden magic:** Predictable behavior, no auto-grouping

---

## User Workflow

### Step 1: Gather Content
**Goal:** Collect all materials without worrying about layout

**Current Implementation:** Keep existing Studio upload flow
- Drag-and-drop images
- Add text blocks
- Add video URLs (YouTube/Vimeo)
- Fill metadata:
  - Title
  - Date
  - Location
  - Intro text
  - Tags

**Action:** Click "Preview & Arrange →" to proceed to Step 2

---

### Step 2: Arrange & Edit
**Goal:** Layout decisions + fine-tune crops and presentation

#### **Initial State (Auto-Arrange)**
When entering Step 2, content is automatically arranged with smart defaults:
- All images default to **4:3 landscape** aspect ratio
- Images appear in upload order
- Text blocks inserted in sequence
- Ready to tweak

**No auto-grouping logic** — CSS handles visual presentation based on consecutive images with same aspect ratio.

#### **Layout Structure**
Three-panel interface:

**Left Panel: Content Library**
- Thumbnail view of all uploaded images
- Text block cards
- Video embeds
- "Add Images" button (can add more content mid-edit)

**Center Panel: Live Preview**
- Shows actual journal layout as it will appear
- Each frame (image/text) is interactive
- Frames stack vertically
- Reorderable via drag handles

**Right Panel: Publishing**
- Metadata review
- Aspect ratio reference guide
- "Save Draft" button
- "Publish" button

---

## Frame Controls

### Image Frames

#### **Default State**
- Image displayed at assigned aspect ratio
- No visible controls

#### **Hover State**
Reveals semi-transparent controls:
- **Aspect Ratio Picker** (3 icon buttons: □ 1:1, ▭ 4:3, ▯ 3:4)
- **"Adjust Crop" button**
- **Delete icon** (×)
- **Drag handle** (⋮⋮) for reordering

#### **Crop/Edit Mode**
Activated by clicking "Adjust Crop" button:
1. Frame becomes highlighted/active
2. Image becomes pannable (drag to reposition within frame)
3. Zoom slider appears (100% to 200%)
4. "Done" ✓ button appears (semi-transparent)
5. Click "Done" or click outside frame to exit

**Crop Storage:**
- Stores focal point (x%, y%) and zoom level
- Applied as CSS `object-position` and scale

---

### Text Frames

#### **Appearance**
- Treated like image frames
- Semi-transparent background
- Rendered text visible

#### **Interactions**
- **Hover:** Shows delete icon (×) and drag handle (⋮⋮)
- **Double-click:** Enter inline edit mode
- **Drag:** Reorder position
- **Delete:** Remove text block

#### **Adding New Text**
- "+ Add Text" button appears between any two frames on hover
- Click → inserts empty text frame at that position
- Auto-enters edit mode

---

## Aspect Ratios

### Core 3 Ratios (v1)
1. **1:1** (Square) — Detail shots, close-ups, balanced compositions
2. **4:3** (Landscape) — Standard horizontal photos, default
3. **3:4** (Portrait) — Vertical shots, people, tall subjects

### Deferred (Future)
- 16:9 (Cinematic wide) — Only if truly needed
- 9:16 (Vertical video) — Rare in photo journals

**Rationale:** Most photo journals use 2-3 aspect ratios max. Starting with 3 avoids decision fatigue while covering 95% of use cases.

---

## Visual Design & Interaction

### Control Aesthetics
- **Semi-transparent backgrounds** — Controls visible but don't overpower content
- **Appear on hover** — Reduce visual noise when browsing
- **Clear iconography** — 1:1 (□), 4:3 (▭), 3:4 (▯), Delete (×), Done (✓)
- **Smooth transitions** — Fade in/out on hover (0.2s)

### Frame States
1. **Default** — No controls visible
2. **Hover** — Controls fade in
3. **Active/Editing** — Highlighted border, crop controls visible
4. **Dragging** — Slightly elevated, semi-transparent

### Spacing & Layout
- Minimal gaps between frames (0.75rem, same as published layout)
- Frames fill container width (max 1000px)
- Text frames have padding for readability

---

## Technical Requirements

### Image Handling
- **Upload:** Support JPG, PNG, HEIC (convert to JPG on server)
- **Max file size:** 10MB per image (warn if larger)
- **Crop storage:** Store as JSON: `{focal_x: 50, focal_y: 50, zoom: 1.0}`
- **Aspect ratio storage:** Store as string: `"4:3"`, `"1:1"`, `"3:4"`

### Data Structure
```json
{
  "title": "Journal Title",
  "slug": "journal-title",
  "date": "2026-06-30",
  "media_blocks": [
    {
      "type": "image_single",
      "src": "images/journal-title/01-photo.jpg",
      "aspect_ratio": "4:3",
      "crop": {
        "focal_x": 50,
        "focal_y": 50,
        "zoom": 1.0
      },
      "caption": "Optional caption"
    },
    {
      "type": "text_note_short",
      "text": "Some text between images"
    }
  ]
}
```

### Block Types Generated
Based on consecutive images with same aspect ratio:
- **1 image** → `image_single`
- **2 images (same ratio)** → `image_pair`
- **3 images (4:3)** → `image_triptych`
- **3-4 images (1:1)** → `image_detail_grid`
- **2 images (different ratios, one large + one small)** → `image_offset_pair`

### Performance
- **Lazy load images** in library (thumbnails only)
- **Debounce crop adjustments** (don't save on every pixel drag)
- **Local storage autosave** (save draft every 30s)

---

## Mobile Support

### Phase 1 (v1)
**Upload Only:**
- Mobile-optimized upload page
- Camera roll access (iPhone)
- Basic metadata input
- Saves as draft
- Continue editing on desktop

### Phase 2 (Future)
**Full mobile editing:**
- Touch-friendly crop controls
- Swipe to reorder
- Simplified single-panel view

**Rationale:** Desktop provides better experience for layout decisions. Mobile upload unblocks iPhone → Studio workflow.

---

## Layout Intelligence (CSS-Driven)

### No Explicit Block Types in UI
User doesn't choose "triptych" or "detail grid." They just:
1. Set aspect ratios per image
2. Order images

CSS automatically handles visual grouping:
- 3 consecutive 4:3 images → renders as triptych
- 4 consecutive 1:1 images → renders as detail grid
- Mixed → renders as appropriate layout

### Spacing Rules
- **Gap between blocks:** 0.75rem (same as published site)
- **Gap within blocks:** 0.75rem
- **Text blocks:** 1.5rem - 2rem vertical padding

---

## User Stories

### Story 1: Create New Journal
**As a user,**  
I want to upload 20 photos and create a journal entry,  
So that I can share my visual story.

**Acceptance Criteria:**
- ✅ Upload multiple images at once (drag-and-drop)
- ✅ Auto-arrange on Step 2 load
- ✅ Change 3-4 image aspect ratios for visual variety
- ✅ Adjust crop on hero image and 2 detail shots
- ✅ Add 2 text blocks between image groups
- ✅ Reorder 1-2 images
- ✅ Publish or save draft

---

### Story 2: Quick Edit Existing Journal
**As a user,**  
I want to fix a poorly cropped image in a published journal,  
So that the composition looks better.

**Acceptance Criteria:**
- ✅ Open existing journal in Studio
- ✅ Click "Adjust Crop" on problem image
- ✅ Pan and zoom to better composition
- ✅ Save changes
- ✅ Re-publish

---

### Story 3: Mobile Upload from iPhone
**As a user,**  
I want to upload photos from my iPhone while traveling,  
So that I can start a journal draft and finish layout on desktop later.

**Acceptance Criteria:**
- ✅ Access Studio upload page on iPhone
- ✅ Select photos from camera roll
- ✅ Add title and basic metadata
- ✅ Save as draft
- ✅ Continue editing on MacBook

---

## Out of Scope (v1)

### Not Building Yet
- ❌ Templates ("Tokyo trip", "Architectural details")
- ❌ Duplicate frames
- ❌ Batch aspect ratio change
- ❌ Undo/redo (use browser back for now)
- ❌ Collaborative editing
- ❌ AI-suggested layouts
- ❌ 16:9 and 9:16 aspect ratios (add later if needed)
- ❌ Full mobile editing interface
- ❌ Video upload (YouTube/Vimeo embeds only)

### Why Defer
Focus on core workflow first. Add complexity only if users request it after using v1.

---

## Success Metrics

### Qualitative
- Can publish a 15-image journal in under 10 minutes
- Crop adjustments feel intuitive (no training needed)
- Mobile upload workflow reduces friction

### Quantitative
- **Time to publish:** <10 min for typical journal (10-20 images)
- **Crop usage:** 20-30% of images adjusted (not all, just key shots)
- **Aspect ratio distribution:** Mostly 4:3 and 1:1, some 3:4
- **Draft → Publish rate:** >80% of drafts get published

---

## Dependencies

### Technical
- Existing Studio codebase (`studio.html`, `js/studio.js`)
- Local server (`serve.py`) for local publishing
- GitHub API integration for online publishing

### Design
- Animated grain texture (already implemented)
- Warm neutral color palette (already implemented)
- Tighter layout spacing (already implemented)

---

## Timeline

### Phase 1: Foundation (Week 1-2)
- Design mockups for Step 2 UI
- Build interactive prototype (HTML/CSS only)
- Test drag interactions and crop UI

### Phase 2: Implementation (Week 3-4)
- Implement Step 2 arrange view
- Build crop tool
- Wire up reordering
- Add text frame editing

### Phase 3: Mobile Upload (Week 5)
- Mobile-optimized upload page
- Test iPhone → Studio workflow

### Phase 4: Polish & Testing (Week 6)
- Refinement based on real use
- Bug fixes
- Performance optimization

---

## Open Questions

1. **Auto-save frequency:** 30s? 60s? Only on explicit save?
2. **Draft storage:** Local storage? Server? Both?
3. **Image optimization:** Resize on upload or on publish?
4. **Crop preview:** Show crop grid/guides, or just drag freely?

---

## Revision History

- **2026-06-30:** Initial PRD created based on design explorations
  - Defined two-step workflow
  - Locked in 3 aspect ratios for v1
  - Specified hover-based controls
  - Deferred mobile editing to Phase 2
