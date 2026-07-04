# Optional Improvements Testing Guide

## Test 1: Loading Spinner ✅

**What:** Shows spinner during Step 1 → Step 2 transition

**How to test:**
1. Open http://localhost:4321/studio.html
2. Upload 5-10 images
3. Click "Continue to Arrange & Edit →"
4. **Expected:** See spinning loader with "Converting images..." text
5. **Expected:** Spinner disappears when Step 2 loads

**Status:** ⏳ Pending user test

---

## Test 2: Preserve Step 2 Edits ✅

**What:** Keeps your arrangement when going back to Step 1

**How to test:**
1. Upload images → Go to Step 2
2. Arrange images (reorder, change ratios, add text)
3. Click "← Back to Upload"
4. Change title or add tags in Step 1
5. Click "Continue to Arrange & Edit →" again
6. **Expected:** Your arranged layout is still there, unchanged

**Bonus test - Add more images:**
1. After arranging in Step 2, go back to Step 1
2. Upload 3 more images
3. Go back to Step 2
4. **Expected:** New images appear in Content Library (left panel)
5. **Expected:** Your existing arrangement is preserved
6. **Expected:** Drag new images from library to add them

**Status:** ⏳ Pending user test

---

## Test 3: Crop Settings in Published Output ✅

**What:** Cropped images display with correct zoom/pan in published site

**How to test:**
1. Upload images → Go to Step 2
2. Hover over an image → Click ✂️ (crop button)
3. Drag image to pan, adjust zoom slider
4. Click "Done"
5. Click "Publish"
6. Open http://localhost:4321
7. Find your entry and open it
8. **Expected:** Image displays with the crop/zoom you set

**Edge case test:**
1. Create entry with some cropped images, some not
2. Publish
3. **Expected:** Only cropped images have crop styling in content.json
4. **Expected:** Non-cropped images display normally

**Status:** ⏳ Pending user test

---

## Technical Details

### Files Modified:

**Loading Spinner:**
- `studio.html` - Added loading overlay HTML
- `css/studio.css` - Added spinner animation styles
- `js/studio.js` - Show/hide spinner in `goToStep()`

**Preserve Edits:**
- `js/studio.js` - Added `mergeNewBlocksToRows()` function
- `js/studio.js` - Modified `goToStep()` to check for existing rows

**Crop Support:**
- `js/studio.js` - Modified `convertRowsToMediaBlocks()` to include crop data
- `js/app.js` - Modified `imgTag()` to accept crop parameter
- `js/app.js` - Updated all block renderers to pass crop data

### Data Structure:

Crop data in content.json:
```json
{
  "type": "image_single",
  "src": "images/entry/01-photo.jpg",
  "crop": {
    "zoom": 1.5,
    "offsetX": -20,
    "offsetY": 10
  }
}
```

Only included if crop is modified from default (zoom: 1, offsetX: 0, offsetY: 0).

---

## Refresh After Changes

**Important:** Refresh the page (Cmd+R / Ctrl+R) to load new JavaScript after these improvements!
