# Studio Step 2 Integration Plan

## Current State
- `studio.html` = Step 1 only (upload + metadata)
- `studio-step2-working.html` = Step 2 prototype (arrange + edit)
- No connection between them

## Integration Options

### Option A: Two-Page Flow (Simplest)
1. Keep `studio.html` as Step 1
2. Add "Preview & Arrange →" button at bottom
3. Button navigates to `studio-arrange.html` with URL params
4. Step 2 reads images/metadata from URL or localStorage

**Pros:** Clean separation, easy to build
**Cons:** Need to pass data between pages

### Option B: Single Page with Views (Better UX)
1. Add Step 2 HTML/CSS to `studio.html`
2. Show/hide views with JavaScript
3. Share data in memory (no page reload)

**Pros:** Smoother UX, shared state
**Cons:** Larger file, more complex

### Option C: Build Full Two-Step in studio.js (Production)
1. Refactor studio.js to support two steps
2. Step 1: Upload → store in memory
3. Step 2: Arrange → use stored data
4. Publish from Step 2

**Pros:** Production-ready, proper architecture
**Cons:** Requires significant refactoring

## Recommendation

Start with **Option B** (single page, toggled views):
- Faster to implement
- Better UX (no page reload)
- Easier to iterate

Once proven, can refactor to Option C.

## Implementation Steps

1. ✅ Create working Step 2 prototype
2. ⏳ Add Step 2 HTML to studio.html (hidden by default)
3. ⏳ Add "Continue to Arrange →" button in Step 1
4. ⏳ Wire button to show Step 2, hide Step 1
5. ⏳ Pass uploaded images from Step 1 canvas to Step 2
6. ⏳ Test end-to-end flow
7. ⏳ Update publish logic to use Step 2 data

## Next Action

Add Step 2 view to studio.html with toggle functionality.
