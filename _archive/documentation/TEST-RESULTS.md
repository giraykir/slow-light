# Studio Two-Step Test Results

## Test Date: 2026-07-01

### Test 1: Initial Load ✅ PASS
- ✅ Studio loads at http://localhost:4321/studio.html
- ✅ Canvas dropzone visible
- ✅ Shows "Drop your photos here" message
- ✅ "Continue to Arrange" button visible but disabled (grayed out)

### Test 2: Upload Photos - METHOD NEEDED
**Expected:** Click canvas or drag photos
**Status:** ⏸️ PENDING - Need to test with actual image files

**Actions to test:**
1. Click canvas → file picker opens
2. Select images → images appear in blocks
3. "Continue" button enables

### Test 3: Navigate to Step 2 - ⏸️ PENDING
**Status:** Cannot test until Test 2 passes

### Current State
- Server running on http://localhost:4321
- Studio.html loads correctly
- Step 1 UI visible
- Step 2 integration code added
- Need manual testing with images

## Manual Test Instructions

To complete testing, user should:

1. **Open:** http://localhost:4321/studio.html
2. **Click** the large dropzone area (or drag image files)
3. **Verify** images appear as thumbnail blocks
4. **Verify** "Continue to Arrange & Edit →" button turns coral (enabled)
5. **Click** "Continue to Arrange & Edit →"
6. **Verify** Step 2 view appears with three panels
7. **Verify** all uploaded images visible in center preview
8. **Test** drag-and-drop reordering
9. **Test** aspect ratio changes
10. **Test** crop mode
11. **Test** "← Back to Upload" returns to Step 1
12. **Test** "Publish" creates entry

## Known Issues to Fix

### Issue 1: First-time UX
- [ ] Need clear visual cue that canvas is clickable
- [ ] Consider adding hover state to canvas-empty

### Issue 2: Step 2 Publish Integration
- [ ] Publish function needs to use `state.journal.rows` instead of `state.journal.blocks`
- [ ] Need to convert rows → media_blocks format for content.json

### Issue 3: Back Button Behavior
- [ ] Need to preserve Step 2 edits when going back to Step 1
- [ ] Currently re-converts blocks → rows each time

## Next Steps

1. User tests the flow manually
2. Report any bugs or issues found
3. Fix publish integration to use Step 2 data
4. Polish and edge case handling
