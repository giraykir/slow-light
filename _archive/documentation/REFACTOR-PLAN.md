# Studio Two-Step Refactoring Plan

## Current Architecture

**State:**
```javascript
state = {
  mode: "journal",
  journal: {
    coverFile, coverSrc, blocks: [], slugTouched
  }
}
```

**Blocks structure:**
```javascript
block = {
  id, kind: "images",
  files: [File, File, ...],
  layout: "auto",
  caption: ""
}
```

## New Architecture

**State with Steps:**
```javascript
state = {
  mode: "journal",
  step: 1, // 1 = upload, 2 = arrange
  journal: {
    // Step 1 data
    coverFile, coverSrc, blocks: [], slugTouched,
    
    // Step 2 data
    rows: []
  }
}
```

**Rows structure (Step 2):**
```javascript
row = {
  type: "image",
  images: [
    { id, file: File, src: dataURL, ratio: "4:3", crop: {...} }
  ]
}
// or
row = {
  type: "text",
  text: "..."
}
```

## Implementation Steps

### Phase 1: Add Step 2 UI
- [ ] Add Step 2 HTML to studio.html (hidden)
- [ ] Add Step 2 CSS (from working prototype)
- [ ] Add step navigation buttons
- [ ] Wire show/hide logic

### Phase 2: Data Conversion
- [ ] Add `convertBlocksToRows()` function
- [ ] Add `convertRowsToMediaBlocks()` function
- [ ] Test round-trip conversion

### Phase 3: Step 2 Functionality
- [ ] Render rows in Step 2 preview
- [ ] Enable drag-and-drop
- [ ] Enable aspect ratio changes
- [ ] Enable crop mode
- [ ] Enable text editing

### Phase 4: Integration
- [ ] Wire "Continue to Arrange" button
- [ ] Pass data from Step 1 → Step 2
- [ ] Update publish to use Step 2 data
- [ ] Test end-to-end

### Phase 5: Polish
- [ ] Handle back button (Step 2 → Step 1)
- [ ] Preserve Step 2 edits when going back
- [ ] Add loading states
- [ ] Handle errors gracefully

## Key Functions to Add

```javascript
// Convert Step 1 blocks → Step 2 rows
function convertBlocksToRows(blocks) {
  // For each "images" block, create a row with images
  // Each image gets default ratio "4:3" and crop settings
}

// Convert Step 2 rows → media_blocks for publishing
function convertRowsToMediaBlocks(rows) {
  // Group consecutive same-ratio images into blocks
  // Apply PRD rules: 1=single, 2=pair, 3=triptych/grid
}

// Navigate between steps
function goToStep(stepNumber) {
  // Show/hide appropriate UI
  // Update state.step
}
```

## Files to Modify

1. **studio.html** - Add Step 2 HTML structure
2. **css/studio.css** - Add Step 2 styles
3. **js/studio.js** - Add step logic and conversion functions

## Rollout Strategy

1. Build Step 2 behind feature flag
2. Test with existing content
3. Enable for new entries
4. Eventually make mandatory

## Next Action

Start with Phase 1: Add Step 2 UI structure to studio.html
