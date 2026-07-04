# Studio Two-Step User Flow

## Detailed Step-by-Step Flow

### STEP 1: Upload & Metadata

**Screen State on Load:**
1. ✅ Title field (empty, placeholder: "Untitled entry")
2. ✅ Intro textarea (optional)
3. ✅ Date field (defaults to today)
4. ✅ Location field
5. ✅ Type dropdown (Photo/Mixed/Film)
6. ✅ Tags field
7. ✅ Details button (expandable)
8. ❓ **CANVAS AREA** - Should show large dropzone with text:
   - "Drop photos here — or click to choose"
   - Large clickable area
   - Should be VERY visible
9. ❌ "Continue to Arrange & Edit →" button (DISABLED, grayed out)
10. ✅ Publish button (at bottom)

**User Action 1: Add Photos**
- **Option A:** Drag image files from desktop → Drop on canvas dropzone
- **Option B:** Click on canvas dropzone → File picker opens → Select images

**Expected Result:**
- Images appear in canvas as photo blocks
- Each block shows thumbnails in a grid
- Block has controls: reorder arrows, delete, add more
- "Continue to Arrange & Edit →" button becomes ENABLED (coral color)

**User Action 2: (Optional) Fill Metadata**
- Add title
- Add location
- Add tags

**User Action 3: Click "Continue to Arrange & Edit →"**

**Expected Result:**
- Step 1 view HIDES
- Step 2 view SHOWS
- Loading state while converting images to data URLs

---

### STEP 2: Arrange & Edit

**Screen State on Entry:**
1. ✅ Header bar with:
   - "← Back to Upload" button (left)
   - "Arranging: [Title]" (center)
   - "Publish" button (right)

2. ✅ Three-column layout:
   - **Left Panel: Content Library** (empty if all images in preview)
   - **Center Panel: Live Preview** (all images from Step 1, auto-arranged)
   - **Right Panel: Controls** (instructions + aspect ratio guide)

3. ✅ Center panel shows:
   - Images in rows (default: all 4:3 landscape)
   - Drop zones between positions (hidden until dragging)
   - "+ Add Text" buttons between rows

**User Action 4: Reorder Images**
- Drag any image
- Drop zones appear
- Drop to new position
- Layout updates

**User Action 5: Change Aspect Ratio**
- Hover over image
- Click □ 1:1 or ▭ 4:3 or ▯ 3:4
- Image reshapes

**User Action 6: Crop Image**
- Hover over image
- Click ✂️ button
- Drag image to pan
- Use zoom slider
- Click "Done"

**User Action 7: Add Text**
- Click "+ Add Text" button
- Text block appears
- Type text
- Click outside to save

**User Action 8: Delete Image**
- Hover over image
- Click × button
- Image moves to library (left panel)

**User Action 9: Publish**
- Click "Publish" button
- Images save to disk
- Entry added to content.json
- Success modal appears

---

## Critical Issues to Check

1. **Is canvas/dropzone visible in Step 1?**
   - Should be large and obvious
   - Should have clear instructions

2. **Does image upload work?**
   - Drop files
   - Or click to select

3. **Does "Continue" button enable after upload?**

4. **Does Step 2 show all images?**

5. **Does drag-and-drop work in Step 2?**

---

## Test Checklist

- [ ] Canvas dropzone is visible on load
- [ ] Can click dropzone to select files
- [ ] Can drag files to dropzone
- [ ] Images appear in canvas blocks
- [ ] "Continue to Arrange" button enables
- [ ] Click "Continue" → Step 2 appears
- [ ] All images visible in Step 2 preview
- [ ] Can drag images within row
- [ ] Can drag images between rows
- [ ] Can change aspect ratio
- [ ] Can enter crop mode
- [ ] Can pan and zoom in crop mode
- [ ] Can add text blocks
- [ ] Can delete images (go to library)
- [ ] Can drag from library back to preview
- [ ] "← Back" returns to Step 1
- [ ] "Publish" works from Step 2
