# Test Plan - July 1, 2026

**Server:** http://localhost:4321/studio.html  
**Status:** 🟢 Running

---

## ✅ Recent Improvements to Test

### 1. Loading Spinner
- [ ] Upload 5+ images
- [ ] Click "Continue to Arrange & Edit →"
- [ ] Verify spinner appears with "Converting images..."
- [ ] Verify spinner disappears when Step 2 loads

### 2. Preserve Step 2 Edits + Add More Images
- [ ] Upload images → Go to Step 2
- [ ] Arrange images (reorder, change ratios)
- [ ] Add a text block
- [ ] Click "← Back to Upload"
- [ ] **Verify:** Step 1 still shows all your images
- [ ] Change title in Step 1
- [ ] Click "Continue to Arrange" again
- [ ] **Verify:** Your arrangement is preserved
- [ ] Go back to Step 1 again
- [ ] Add 3 MORE images
- [ ] Go to Step 2
- [ ] **Verify:** New images appear in library (left panel)
- [ ] **Verify:** Existing arrangement unchanged
- [ ] Drag new images from library to preview

### 3. Crop Settings in Published Output
- [ ] Upload images → Go to Step 2
- [ ] Hover image → Click ✂️ (crop)
- [ ] Drag image to pan
- [ ] Adjust zoom slider
- [ ] Click "Done"
- [ ] Publish the entry
- [ ] Open published site (http://localhost:4321)
- [ ] **Verify:** Image shows correct crop/zoom

---

## 🐛 Edge Cases to Fix

### Edge Case 1: Empty State Handling
**Scenario:** User deletes all images in Step 2
- [ ] Delete all images from preview (send to library)
- [ ] Delete all images from library
- [ ] **What happens?** Can they still publish?
- [ ] **What happens?** Can they go back to Step 1?
- [ ] **Expected:** Should show "No images" message, disable Publish button

### Edge Case 2: Large Library
**Scenario:** User has 50+ images in library
- [ ] Upload 50 images in Step 1
- [ ] Go to Step 2 → Delete all images to send to library
- [ ] **Does library scroll?**
- [ ] **Is it slow?**
- [ ] **Should we add:** Search/filter? Pagination?

### Edge Case 3: Going Back from Empty Step 2
**Scenario:** User goes to Step 2 but hasn't arranged anything
- [ ] Upload images in Step 1
- [ ] Go to Step 2 (images auto-arranged)
- [ ] Immediately click "← Back to Upload"
- [ ] Go to Step 2 again
- [ ] **Verify:** Images still show (not lost)

### Edge Case 4: Add More Images While Some Are in Library
**Scenario:** User has images in preview AND library, then adds more
- [ ] Upload 10 images → Step 2
- [ ] Move 5 images to library
- [ ] Keep 5 in preview
- [ ] Go back to Step 1
- [ ] Add 5 more images
- [ ] Go to Step 2
- [ ] **Verify:** New images added to library (not duplicated)
- [ ] **Verify:** Preview arrangement unchanged

### Edge Case 5: Videos in Library
**Scenario:** User deletes all videos, then goes back to Step 1
- [ ] Add video embed in Step 1
- [ ] Go to Step 2
- [ ] Delete video (goes to library)
- [ ] Go back to Step 1
- [ ] Add another video
- [ ] Go to Step 2
- [ ] **Verify:** Both videos in library
- [ ] **Verify:** Can drag both back to preview

### Edge Case 6: Publish Without Going to Step 2
**Scenario:** User publishes directly from Step 1 (old workflow)
- [ ] Upload images in Step 1
- [ ] Click "Publish" without going to Step 2
- [ ] **Does it work?**
- [ ] **Should it work?** Or should we force Step 2?

---

## 🔧 Potential Improvements

### A. "Add More Images" Button in Step 2
**Why:** Currently you have to go back to Step 1 to add more images  
**Alternative:** Add "+ Upload More" button in Step 2 library panel

### B. Empty State Guidance
**Current:** Just shows "All content in preview"  
**Better:** Show hints like:
- "Drag images here to remove from layout"
- "← Go back to upload more images"

### C. Keyboard Shortcuts in Step 2
- Delete key → Remove selected image
- Arrow keys → Navigate between images
- 1/2/3 → Change aspect ratio
- C → Enter crop mode
- Esc → Exit crop mode

### D. Undo/Redo
- Track state history for Step 2 edits
- Cmd+Z / Ctrl+Z to undo

---

## 📊 Test Results

**Date:**  
**Tester:**  
**Browser:**  

### Improvements Status:
- Loading Spinner: ⏳ Not tested
- Preserve Edits: ⏳ Not tested
- Crop Settings: ⏳ Not tested

### Edge Cases Found:
_(Record any bugs or unexpected behavior here)_

### Performance Notes:
- How many images before slowdown?
- Conversion time for 10 images?
- Conversion time for 50 images?

---

## Next Steps

After testing:
1. ✅ Fix critical edge cases (empty states, error handling)
2. 🚀 Add "Upload More" button in Step 2?
3. 🎨 Improve empty state messaging?
4. ⌨️ Add keyboard shortcuts?
5. 🔄 Add undo/redo?
6. 📱 Mobile upload page (postponed for now)
