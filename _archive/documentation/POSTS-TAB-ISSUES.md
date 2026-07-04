# Posts Tab Issues - Found During Testing

**Date:** July 3, 2026  
**Status:** 🔍 Issues Identified

---

## Issues Found

### 1. ❌ Edit Button Doesn't Reset Step 2 State

**Problem:**
When editing an entry from Posts tab, the code loads data into Step 1 blocks but:
- Doesn't reset `state.step` to 1
- Doesn't clear `state.journal.rows` (Step 2 data)
- Doesn't clear `state.journal.library`

**Result:**
If you were in Step 2 when you clicked Edit, the Step 2 view stays visible but shows stale/wrong data.

**Code Location:** `js/studio.js` line 1242-1288 (`loadEntryIntoEditor`)

**Current Code:**
```javascript
function loadEntryIntoEditor(e, coll) {
  // ... loads data ...
  state.journal.blocks = (e.media_blocks || []).map(blockFromMedia).filter(Boolean);
  setMode("journal");
  renderCanvas();
  // ❌ Missing: doesn't reset Step 2 state!
}
```

**Fix Needed:**
```javascript
function loadEntryIntoEditor(e, coll) {
  // ... existing code ...
  
  // Reset Step 2 state when loading an entry for editing
  state.step = 1;
  state.journal.rows = [];
  state.journal.library = [];
  state.journal.videoLibrary = [];
  
  state.journal.blocks = (e.media_blocks || []).map(blockFromMedia).filter(Boolean);
  setMode("journal");
  renderCanvas();
  
  // Ensure Step 1 is visible, Step 2 is hidden
  $("#journal-form").classList.remove("is-hidden");
  $("#arrange-view").classList.add("is-hidden");
}
```

---

### 2. ⚠️ Edit Converts media_blocks Back to Blocks

**Problem:**
When you edit an entry:
1. Published entry has `media_blocks` (from Step 2 arrangement)
2. `loadEntryIntoEditor` converts them to `blocks` (Step 1 format)
3. Loses Step 2 arrangement information (aspect ratios, crop settings)

**Result:**
If you arranged images in Step 2 with specific aspect ratios and crop, then edit the entry later, you lose that arrangement and start fresh in Step 1.

**This may be intentional** - editing resets to Step 1 for simplicity.

**Trade-off:**
- ✅ Simpler: Always start editing in Step 1
- ❌ Loses Step 2 arrangement data on edit

**Alternative Fix (if you want to preserve Step 2 data):**
Would need to:
1. Detect if entry was created via Step 2 (has multiple image types in media_blocks)
2. Convert media_blocks back to Step 2 format (rows with aspect ratios)
3. Load directly into Step 2

This is complex - probably OK to just start in Step 1 for edits.

---

### 3. ⚠️ Delete Requires Two Clicks

**Code Check:**
```javascript
row.querySelector(".post-delete").onclick = async () => {
  if (!confirm(`Delete "${e.title || e.slug}"? This will remove the post and all its media files.`)) return;
  // ... delete logic ...
};
```

Seems correct - has confirmation dialog.

**Need to test:** Does confirmation actually show? Does delete work?

---

### 4. ⚠️ Media Block Type Conversion Issues

**Problem:**
`blockFromMedia()` converts `media_blocks` back to blocks, but:
- Doesn't handle NEW block types from Step 2: `image_single`, `image_detail_grid`
- Only handles OLD types: `image_full`, `image_pair`, `image_triptych`, `gallery_grid`

**Code:** Line 1229-1239

**Missing Conversions:**
```javascript
// Currently NOT handled:
- image_single → should become "images" block with 1 file
- image_detail_grid → should become "images" block with 3 files
```

**Fix Needed:**
Add these cases to `blockFromMedia()`:
```javascript
if (mb.type === "image_single") {
  const b = makeBlock("images");
  b.files = mb.src ? [{ src: mb.src }] : [];
  b.layout = "auto";  // or "single"
  b.caption = mb.caption || "";
  return b;
}
if (mb.type === "image_detail_grid") {
  const b = makeBlock("images");
  b.files = imgs;
  b.layout = "grid";
  b.caption = mb.caption || "";
  return b;
}
```

---

## Test Scenarios

### Scenario 1: Edit Entry (Step 1 → Posts → Edit)
1. Create entry in Step 1 only
2. Publish
3. Go to Posts tab
4. Click Edit
5. **Expected:** Should load in Step 1, show correct data
6. **Test:** Make changes, save

### Scenario 2: Edit Entry Created in Step 2
1. Create entry: Step 1 → Step 2 (arrange)
2. Publish
3. Go to Posts tab
4. Click Edit
5. **Expected:** Should load in Step 1 (arrangement lost)
6. **Known Issue:** Loses Step 2 arrangement

### Scenario 3: Edit While in Step 2
1. Start creating new entry → go to Step 2
2. Don't finish, go to Posts tab
3. Click Edit on an existing entry
4. **Current Bug:** Step 2 view stays visible with wrong data
5. **Expected after fix:** Should switch to Step 1, clear Step 2 state

### Scenario 4: Delete Entry
1. Go to Posts tab
2. Click Delete
3. **Expected:** Confirmation dialog
4. Confirm
5. **Expected:** Entry removed from list
6. **Expected:** Files deleted (if using local server)

---

## Manual Test Instructions

**Open Console (F12) for all tests to see errors**

### Test 1: Edit from Posts Tab
```
1. Go to Posts tab
2. Click "Edit" on any entry
3. Check Console for errors
4. Verify:
   - [ ] Entry data loads correctly
   - [ ] You're in Step 1 (not Step 2)
   - [ ] Images/text visible
   - [ ] Can edit and save changes
```

### Test 2: Delete from Posts Tab
```
1. Go to Posts tab
2. Click "Delete" on a test entry
3. Verify:
   - [ ] Confirmation dialog appears
   - [ ] If you confirm, entry disappears
   - [ ] Console shows no errors
```

### Test 3: Edit While in Step 2
```
1. Start new entry in Step 1
2. Go to Step 2 (arrange)
3. Without saving, click Posts tab
4. Click Edit on an existing entry
5. Verify:
   - [ ] Switches to Step 1 (not stuck in Step 2)
   - [ ] Correct entry data loads
   - [ ] No stale Step 2 data visible
```

---

## Priority

**HIGH - Fix Now:**
1. ✅ Issue #1 - Edit doesn't reset Step 2 state (causes broken UI)

**MEDIUM - Consider:**
2. ⚠️ Issue #4 - Missing media block type conversions (edit may fail for Step 2 entries)

**LOW - Document:**
3. ⚠️ Issue #2 - Loses Step 2 arrangement on edit (may be intentional)

---

## Recommended Fix

Apply Issue #1 fix immediately - it's a clear bug that breaks the UI.
