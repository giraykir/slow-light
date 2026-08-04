# Manual Deploy Workflow
**For Advanced Users / Troubleshooting**

If the double-click scripts aren't working, or you prefer to do things manually, here's the complete terminal workflow.

---

## 📋 Prerequisites

- Python 3 installed on your Mac
- Git installed on your Mac
- GitHub account
- Netlify account (optional, for auto-deploy)

---

## 🚀 Method 1: Using the Scripts (Easy)

### Start Studio
1. Open Finder
2. Navigate to: `ObsidianVault/NAS/4.Creative Projects/Aslowlight_visual journey/`
3. **Double-click:** `Start Studio.command`
4. Studio opens in your browser automatically
5. Create/edit journals, click Publish

### Publish to Live Site
1. **Double-click:** `Publish to Live Site.command`
2. Enter a description (e.g., "new journal: weekend photos")
3. Press Enter
4. Wait 1-2 minutes
5. Your live site is updated!

---

## 💻 Method 2: Manual Terminal Commands

If you prefer typing commands or the scripts aren't working:

### Step 1: Start the Studio

**Open Terminal:**
- Press `Cmd + Space`
- Type "Terminal"
- Press Enter

**Type these commands:**
```bash
cd "/Users/giraykirmizi/ObsidianVault/NAS/4.Creative Projects/Aslowlight_visual journey"
python3 serve.py
```

**What you'll see:**
```
Visual Journal running →  http://localhost:4321
  Site:    http://localhost:4321/index.html
  Studio:  http://localhost:4321/studio.html
```

**Open Studio in Chrome:**
- Go to: http://localhost:4321/studio.html

---

### Step 2: Create/Edit Journal

1. Upload photos
2. Click "Continue to Arrange & Edit →"
3. Arrange photos (drag-and-drop, crop, aspect ratios)
4. Add text blocks if desired
5. Click **"Publish"**

**What happens:**
- ✅ Photos saved to `images/[slug]/`
- ✅ Entry added to `content.json`
- ✅ Syncthing syncs to other Macs automatically
- ❌ **NOT live on internet yet**

**Preview locally:**
- Go to: http://localhost:4321
- See how it looks

---

### Step 3: Stop the Server

**In Terminal window:**
- Press `Ctrl + C`

**What you'll see:**
```
^C
Keyboard interrupt received, exiting.
```

---

### Step 4: Publish to Live Site

**In the same Terminal window, type:**

```bash
git add .
```
**What this does:** Marks all changed files to be saved

```bash
git commit -m "add new journal: weekend in Amsterdam"
```
**What this does:** Saves the changes with a description  
**Note:** Change the text in quotes to describe what you did

```bash
git push
```
**What this does:** Sends changes to GitHub → Netlify auto-deploys → Live in 1-2 minutes

**What you'll see:**
```
Enumerating objects: 15, done.
Counting objects: 100% (15/15), done.
Delta compression using up to 8 threads
Compressing objects: 100% (8/8), done.
Writing objects: 100% (9/9), 2.31 MiB | 1.53 MiB/s, done.
Total 9 (delta 6), reused 0 (delta 0), pack-reused 0
To github.com:username/visual-journal.git
   abc1234..def5678  main -> main
```

**Success!** Your site is now deploying to the internet.

---

## 🌐 Verify It's Live

**Wait 1-2 minutes**, then:
- Go to your Netlify URL (e.g., `your-site.netlify.app`)
- Or your custom domain if configured
- You should see your new journal entry!

---

## 🔄 Full Workflow Summary

```bash
# 1. Start Studio
cd "/Users/giraykirmizi/ObsidianVault/NAS/4.Creative Projects/Aslowlight_visual journey"
python3 serve.py

# 2. Create journal in browser
# → http://localhost:4321/studio.html

# 3. Stop server (Ctrl+C in Terminal)

# 4. Publish to live site
git add .
git commit -m "describe your changes here"
git push

# Done! Live in 1-2 minutes
```

---

## 🔧 Troubleshooting

### "python3: command not found"
**Fix:** Install Python 3
```bash
brew install python3
```

### "git: command not found"
**Fix:** Install Git
```bash
xcode-select --install
```

### "fatal: not a git repository"
**Fix:** Initialize Git (first time only)
```bash
cd "/Users/giraykirmizi/ObsidianVault/NAS/4.Creative Projects/Aslowlight_visual journey"
git init
git remote add origin https://github.com/YOUR-USERNAME/visual-journal.git
git branch -M main
git add .
git commit -m "initial commit"
git push -u origin main
```

### "Permission denied (publickey)"
**Fix:** Set up GitHub SSH key
1. Follow: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
2. Or use HTTPS instead: `git remote set-url origin https://github.com/YOUR-USERNAME/visual-journal.git`

### "Nothing to commit, working tree clean"
**Fix:** This means there are no changes to publish. You already published everything!

### Can't access localhost:4321
**Possible causes:**
- Server isn't running (type `python3 serve.py` first)
- Port is already in use (close other instances)
- Firewall blocking (unlikely on localhost)

---

## 📂 File Locations

### Studio files saved here:
```
visual-journal/
├── content.json          ← All your journal entries
├── images/
│   └── [journal-slug]/   ← Photos for each journal
└── videos/
    └── [journal-slug]/   ← Videos (if any)
```

### Live site files:
```
Same folder! 
Git push sends these to GitHub → Netlify → Live internet
```

---

## 🎯 Quick Reference

| Command | What it does |
|---------|-------------|
| `cd [path]` | Change to that folder |
| `python3 serve.py` | Start local server |
| `Ctrl + C` | Stop server |
| `git add .` | Mark all changes |
| `git commit -m "..."` | Save with description |
| `git push` | Publish to internet |
| `git status` | See what changed |
| `git log` | See history of changes |

---

## 🆘 Still Stuck?

Check these files for more help:
- `SESSION-SUMMARY-2026-07-04.md` - What we built today
- `PROJECT-SUMMARY.md` - Complete feature documentation
- `README.md` - General project info

Or refer to the git safety skill:
- `.claude/skills/git-safety.md` - Git best practices

---

## 💡 Tips

**Commit frequently**
- Better to have many small commits than one giant one
- Easier to find when something broke
- Better descriptions

**Use descriptive commit messages**
- ✅ Good: "add journal: summer walk in amsterdam"
- ✅ Good: "fix: crop mode not working on mobile"
- ❌ Bad: "update"
- ❌ Bad: "changes"

**Preview before publishing**
- Always check http://localhost:4321 first
- Make sure everything looks right
- Then `git push`

**Work on one Mac at a time**
- Let Syncthing finish syncing before switching Macs
- If both Macs edit at once, you might get merge conflicts

---

## 📱 Two Mac Workflow

### Work Mac (Adobe editing)
```bash
# Edit photos in Photoshop/Lightroom
# Then:
cd "/Users/giraykirmizi/ObsidianVault/NAS/4.Creative Projects/Aslowlight_visual journey"
python3 serve.py
# → Create journal in Studio
# Ctrl+C when done
git add .
git commit -m "new journal: [title]"
git push
```

### Personal Mac
```bash
# Same process!
# Syncthing keeps both Macs in sync automatically
# Just git push to make it live
```

**No need to `git pull`** - Syncthing handles sync between your Macs!

---

## 🎨 Workflow Diagram

```
┌─────────────────┐
│   Work Mac      │
│  or Personal    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 1. Edit Photos  │ (Photoshop/Lightroom)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Start Studio │ (python3 serve.py)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. Create       │ (Upload, arrange, publish)
│    Journal      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 4. Preview      │ (http://localhost:4321)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 5. git push     │ (Make it LIVE)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    GitHub       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Netlify      │ (Auto-deploys)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  LIVE WEBSITE   │ ✨
└─────────────────┘
```

---

**Last Updated:** July 4, 2026  
**Your Setup:** Syncthing + Git + Netlify
