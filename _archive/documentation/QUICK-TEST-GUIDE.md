# Quick Test Guide - Edge Case Fixes

**URL:** http://localhost:4321/studio.html  
**What Changed:** Empty states, draft auto-save, "Upload More" button

---

## 🚀 Quick 5-Minute Test

### Test 1: Empty States (2 minutes)

1. Open studio.html
2. Upload 5 images
3. Click "Continue to Arrange →"
4. Delete all 5 images by dragging to library
5. ✅ **Check:** Library shows helpful message
6. Delete all images from library
7. ✅ **Check:** Preview shows "Nothing to arrange yet" with back button

### Test 2: Draft Save (2 minutes)

1. Upload images → Arrange in Step 2
2. Change some aspect ratios
3. Reorder images
4. Refresh the page (Cmd+R / Ctrl+R)
5. ✅ **Check:** Prompt appears "Found a draft from 0m ago"
6. Click OK
7. ✅ **Check:** Your arrangement is back exactly as you left it

### Test 3: Upload More Button (1 minute)

1. Go to Step 2
2. ✅ **Check:** "+ Upload More" button visible in library header
3. Click it
4. Upload 3 more images in Step 1
5. Go back to Step 2
6. ✅ **Check:** New images in library, old arrangement unchanged

---

## 🐛 What to Look For

### Good Signs ✅
- Empty states show helpful text
- Draft restores correctly
- No console errors
- Everything feels smooth

### Bad Signs ⚠️
- Blank white screens
- Console errors (F12 → Console tab)
- Draft doesn't restore
- Button doesn't work
- Images disappear

---

## 🔧 If Something Breaks

1. Open Console (F12)
2. Take a screenshot of any red errors
3. Tell me:
   - What you were doing
   - What happened
   - What you expected

---

## 📸 What You Should See

### Empty Library:
```
┌─────────────────────────┐
│ Content Library         │
│ + Upload More           │
├─────────────────────────┤
│                         │
│  All content in preview │
│                         │
│  Drag images here to    │
│  remove from layout,    │
│  or go back to upload   │
│  more.                  │
│                         │
└─────────────────────────┘
```

### Completely Empty:
```
┌──────────────────────────────────┐
│                                  │
│   Nothing to arrange yet         │
│                                  │
│   Go back to upload images,      │
│   videos, or text.               │
│                                  │
│   [← Back to Upload]             │
│                                  │
└──────────────────────────────────┘
```

### Draft Restore Prompt:
```
┌────────────────────────────────────┐
│  Found a draft from 5m ago.        │
│  Restore your previous             │
│  arrangement?                      │
│                                    │
│      [Cancel]        [OK]          │
└────────────────────────────────────┘
```

---

## ✅ If Everything Works

You should be able to:
1. ✅ See helpful messages when empty
2. ✅ Refresh without losing work
3. ✅ Add more images easily from Step 2
4. ✅ Close browser and come back to your draft
5. ✅ Publish successfully (draft auto-clears)

---

## 🎯 Priority: Test These First

1. **Draft Save/Restore** (most important - prevents data loss)
2. **Empty States** (prevents confusion)
3. **Upload More Button** (convenience feature)

Just go through the 5-minute test above and let me know what happens!
