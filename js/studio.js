/* =============================================================================
   Visual Journal — Studio
   A local, no-server authoring tool. Compose a journal entry or film, then
   Publish: in Chrome/Edge/Arc it writes media into the project and updates
   content.json directly (File System Access API); elsewhere it downloads the
   media and copies the entry JSON for you to drop in.
   ========================================================================== */

import { ghCommit, ghToken, ghConfig, ghVerify } from "./github.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const HAS_FSAA = "showDirectoryPicker" in window;

/* On localhost we save via serve.py; anywhere else (the live site) we publish
   straight to GitHub and let Netlify deploy. */
const ONLINE = !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && !location.hostname.endsWith(".local");

/* ----- helpers ------------------------------------------------------------- */
const slugify = (s) =>
  (s || "")
    .toString().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
const extOf = (name) => { const i = name.lastIndexOf("."); return i >= 0 ? name.slice(i + 1).toLowerCase() : "jpg"; };
const stripExt = (name) => { const i = name.lastIndexOf("."); return i >= 0 ? name.slice(0, i) : name; };
const pad = (n) => String(n).padStart(2, "0");
const todayISO = () => new Date().toISOString().slice(0, 10);
const tagList = (s) => (s || "").split(",").map((t) => t.trim()).filter(Boolean);
const uid = () => "b" + Math.random().toString(36).slice(2, 8);

function parseEmbed(url) {
  const u = (url || "").trim();
  let m;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/))) return { provider: "youtube", id: m[1] };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { provider: "vimeo", id: m[1] };
  return null;
}
function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}

/* ----- IndexedDB: remember the project folder handle ----------------------- */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("vj-studio", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("h");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbSet(k, v) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction("h", "readwrite");
    t.objectStore("h").put(v, k);
    t.oncomplete = () => res(); t.onerror = () => rej(t.error);
  });
}
async function idbGet(k) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction("h", "readonly");
    const rq = t.objectStore("h").get(k);
    rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
  });
}

/* ----- File System Access plumbing ----------------------------------------- */
let rootHandle = null;

async function ensurePerm(handle, mode = "readwrite") {
  const opts = { mode };
  if ((await handle.queryPermission(opts)) === "granted") return true;
  if ((await handle.requestPermission(opts)) === "granted") return true;
  return false;
}
async function getDir(root, path) {
  let h = root;
  for (const part of path.split("/").filter(Boolean)) h = await h.getDirectoryHandle(part, { create: true });
  return h;
}
async function writeFileInto(root, path, blob) {
  const parts = path.split("/");
  const name = parts.pop();
  const dir = parts.length ? await getDir(root, parts.join("/")) : root;
  const fh = await dir.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(blob); await w.close();
}
async function readContentJSON(root) {
  try {
    const fh = await root.getFileHandle("content.json");
    const f = await fh.getFile();
    const j = JSON.parse(await f.text());
    return { journals: j.journals || [], films: j.films || [] };
  } catch (_) {
    return { journals: [], films: [] };
  }
}

function inIframe() {
  try { return window.self !== window.top; } catch (_) { return true; }
}

async function connect() {
  // Give clear feedback instead of failing silently.
  if (!HAS_FSAA) {
    setStatus("This browser can't open folders directly. Use Chrome, Edge, or Arc — or just hit Publish, which will download your media to drop in.", "err");
    return;
  }
  if (!window.isSecureContext) {
    setStatus("Folder access needs http://localhost — open studio.html at the localhost URL, not from a file:// path.", "err");
    return;
  }
  if (inIframe()) {
    setStatus("Open this page in a real browser tab (http://localhost:4321/studio.html), not inside the preview pane — folder access is blocked in embedded frames.", "err");
    return;
  }
  try {
    setStatus("");
    const h = await window.showDirectoryPicker({ id: "vj-root", mode: "readwrite" });
    if (!(await ensurePerm(h))) { setStatus("Permission for that folder was denied.", "err"); return; }
    rootHandle = h;
    await idbSet("root", h);
    updateConnUI("on", h.name);
    setStatus("Connected to “" + h.name + "”. You're ready to publish.", "ok");
  } catch (e) {
    if (e && e.name === "AbortError") return; // user closed the picker — fine
    setStatus("Couldn't open the folder picker. If you're viewing this inside an app preview pane, open http://localhost:4321/studio.html in a normal browser tab instead.", "err");
  }
}
async function restoreConnection() {
  if (!HAS_FSAA) return;
  const h = await idbGet("root");
  if (!h) return;
  // Re-checking permission without a gesture may return "prompt" — show a soft state.
  const opts = { mode: "readwrite" };
  const p = await h.queryPermission(opts);
  if (p === "granted") { rootHandle = h; updateConnUI("on", h.name); }
  else { rootHandle = h; updateConnUI("warn", h.name + " — click to reconnect"); }
}

function updateConnUI(state, label) {
  $("#conn-dot").dataset.state = state;
  const map = { on: label || "Connected", warn: label || "Reconnect", off: "Not connected" };
  $("#conn-label").textContent = map[state] || "Not connected";
  $("#connect-btn").textContent = state === "on" ? "Change folder" : state === "warn" ? "Reconnect" : "Connect project folder";
}

/* Detect the local save server (serve.py). If present, Publish writes to disk;
   if not, Publish falls back to downloading the media. No folder picker needed. */
async function checkSaveServer() {
  const dot = $("#conn-dot");
  const label = $("#conn-label");
  const btn = $("#connect-btn");

  if (ONLINE) {
    // live site → publish straight to GitHub (needs a token, once per device)
    btn.classList.remove("is-hidden");
    btn.textContent = ghToken.has() ? "GitHub ✓" : "Connect to publish";
    btn.onclick = openGhModal;
    if (ghToken.has()) { dot.dataset.state = "on"; label.textContent = `Publishing live · ${ghConfig.repo}`; }
    else { dot.dataset.state = "warn"; label.textContent = "Connect GitHub to publish"; }
    return;
  }

  btn.classList.add("is-hidden"); // local: no folder picker
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    if (res.ok) { dot.dataset.state = "on"; label.textContent = "Saving to this folder"; return; }
  } catch (_) { /* not running */ }
  dot.dataset.state = "warn";
  label.textContent = "Publish will download — run serve.py to save here";
}

/* =============================================================================
   LIGHTROOM INBOX — photos exported from Lightroom into inbox/ show up here
   as a one-click draft. Consumed (deleted from inbox) after a successful publish.
   ========================================================================== */
let inboxPending = []; // names pulled into the current post, cleared on publish

async function checkInbox() {
  if (ONLINE) return; // inbox lives on this Mac; only meaningful via serve.py
  let files = [];
  try {
    const res = await fetch("/api/inbox", { cache: "no-store" });
    if (res.ok) files = (await res.json()).files || [];
  } catch (_) { return; }
  const banner = $("#inbox-banner");
  if (!banner) return;
  if (!files.length) { banner.classList.add("is-hidden"); sizeArrangeView(); return; }
  banner.classList.remove("is-hidden");
  sizeArrangeView(); // the banner changes how much room is left below it
  banner.innerHTML =
    `📸 <strong>${files.length}</strong> photo${files.length === 1 ? "" : "s"} from Lightroom ` +
    `<span class="inbox-actions">` +
    `<button type="button" id="inbox-add" class="s-btn s-btn-primary">Start a post with them</button>` +
    `<button type="button" id="inbox-dismiss" class="s-btn s-btn-ghost" title="Delete them from the inbox">Discard</button>` +
    `</span>`;
  $("#inbox-add").onclick = () => pullInbox(files);
  $("#inbox-dismiss").onclick = async () => {
    if (!confirm(`Delete these ${files.length} exported photo${files.length === 1 ? "" : "s"} from the inbox? (Your Lightroom originals are untouched.)`)) return;
    await consumeInbox(files.map((f) => f.name));
    checkInbox();
  };
}

async function pullInbox(files) {
  setStatus(`Loading ${files.length} photo${files.length === 1 ? "" : "s"} from Lightroom…`);
  const loaded = [];
  for (const f of files) {
    try {
      const blob = await (await fetch(`/inbox/${encodeURIComponent(f.name)}`)).blob();
      loaded.push(new File([blob], f.name, { type: blob.type || "image/jpeg" }));
    } catch (_) { /* skip unreadable file */ }
  }
  if (!loaded.length) { setStatus("Couldn't read the inbox photos.", "err"); return; }
  setMode("journal");
  addPhotosBulk(loaded);
  refreshContinueButton();
  inboxPending = files.map((f) => f.name);
  $("#inbox-banner").classList.add("is-hidden");
  setStatus(`${loaded.length} photo${loaded.length === 1 ? "" : "s"} added — arrange and publish. The inbox clears itself after you publish.`, "ok");
}

/* Clear the inbox. Pass a post title to file the originals into "post contents"
   instead of deleting them (that's what publishing does); Discard passes none. */
async function consumeInbox(names, title) {
  if (!names || !names.length) return;
  try {
    await fetch("/api/inbox/consume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names, title: title || "" }),
    });
  } catch (_) { /* non-fatal — files just stay in the inbox */ }
}

/* =============================================================================
   STATE
   ========================================================================== */
const state = {
  mode: "journal",
  step: 1, // Step 1: Upload | Step 2: Arrange & Edit
  journal: { coverFile: null, coverSrc: null, blocks: [], slugTouched: false, rows: [], library: [], videoLibrary: [] },
  film: { posterFile: null, posterSrc: null, videoFile: null, videoSrc: null, stills: [], vsrc: "embed", slugTouched: false },
};

/* =============================================================================
   BLOCK BUILDER (journal)
   ========================================================================== */
const BLOCK_LABEL = {
  images: "Photos", note: "Note", embed: "Video — link", video: "Video — file", divider: "Divider",
};

/* ----- block factory + mutations ------------------------------------------- */
function makeBlock(kind, files) {
  const b = { id: uid(), kind };
  if (kind === "images") Object.assign(b, { files: files ? files.slice() : [], layout: "auto", caption: "" });
  if (kind === "note") b.text = "";
  if (kind === "embed") Object.assign(b, { url: "", caption: "" });
  if (kind === "video") Object.assign(b, { file: files ? files[0] : null, posterFile: null, caption: "" });
  return b;
}
function insertBlockAt(index, kind, files) {
  const b = makeBlock(kind, files);
  state.journal.blocks.splice(index, 0, b);
  renderCanvas();
  return b;
}
function removeBlock(id) {
  state.journal.blocks = state.journal.blocks.filter((b) => b.id !== id);
  renderCanvas();
}
function moveBlock(id, dir) {
  const arr = state.journal.blocks;
  const i = arr.findIndex((b) => b.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  renderCanvas();
}
function reorderBlocks(dragId, beforeId) {
  const arr = state.journal.blocks;
  const from = arr.findIndex((b) => b.id === dragId);
  if (from < 0) return;
  const [moved] = arr.splice(from, 1);
  let to = beforeId ? arr.findIndex((b) => b.id === beforeId) : arr.length;
  if (to < 0) to = arr.length;
  arr.splice(to, 0, moved);
  renderCanvas();
}

/* bulk drop helper: add many photos with the least friction.
   Appends to the last Photos block if it's the tail, else makes a new one. */
function addPhotosBulk(files, atIndex = null) {
  if (!files.length) return;
  if (atIndex == null) {
    const last = state.journal.blocks[state.journal.blocks.length - 1];
    if (last && last.kind === "images") { last.files.push(...files); renderCanvas(); return; }
    insertBlockAt(state.journal.blocks.length, "images", files);
  } else {
    insertBlockAt(atIndex, "images", files);
  }
}

/* =============================================================================
   CANVAS — Squarespace-style document: bulk drop, drag-reorder, inline insert
   ========================================================================== */
function renderCanvas() {
  const c = $("#canvas");
  c.innerHTML = "";
  const blocks = state.journal.blocks;

  if (blocks.length === 0) {
    c.appendChild(emptyDropzone());
    refreshPublishEnabled();
    refreshContinueButton();
    return;
  }

  c.appendChild(insertPoint(0));
  blocks.forEach((b, i) => {
    c.appendChild(renderCanvasBlock(b, i));
    c.appendChild(insertPoint(i + 1));
  });
  wireBlockDnD(c);
  refreshPublishEnabled();
  refreshContinueButton();
}

function emptyDropzone() {
  const z = document.createElement("div");
  z.className = "canvas-empty dropzone";
  z.innerHTML = `
    <div class="ce-icon">⌷</div>
    <p class="ce-title">Drop your photos here</p>
    <p class="ce-sub">Add as many as you like — they'll lay out automatically. Or click to choose.</p>
    <button type="button" class="s-btn ce-sample">Load a sample entry</button>`;
  z.addEventListener("click", () => pickFiles({ accept: "image/*", multiple: true }, (fs) => addPhotosBulk(fs)));
  z.querySelector(".ce-sample").addEventListener("click", (e) => { e.stopPropagation(); loadSample(); });
  attachFileDrop(z, (fs) => {
    const imgs = fs.filter((f) => f.type.startsWith("image/"));
    const vids = fs.filter((f) => f.type.startsWith("video/"));
    if (imgs.length) addPhotosBulk(imgs);
    vids.forEach((v) => insertBlockAt(state.journal.blocks.length, "video", [v]));
  });
  return z;
}

/* Fill the composer with a realistic, ready-to-play entry (fetches demo photos).
   Purely for trying things out — edit or clear it freely. */
async function loadSample() {
  setStatus("Loading sample…");
  const seeds = ["vj-sample-a", "vj-sample-b", "vj-sample-c", "vj-sample-d"];
  const sizes = ["1600/1067", "1000/1250", "1600/900", "1200/1500"];
  const files = [];
  try {
    for (let i = 0; i < seeds.length; i++) {
      const blob = await (await fetch(`https://picsum.photos/seed/${seeds[i]}/${sizes[i]}`)).blob();
      files.push(new File([blob], `sample-${i + 1}.jpg`, { type: blob.type || "image/jpeg" }));
    }
  } catch (_) { /* offline — still show the block structure */ }

  $("#j-title").value = "Rain after six";
  state.journal.slugTouched = false;
  $("#j-slug").value = "rain-after-six";
  $("#j-title").dispatchEvent(new Event("input"));   // grows intro / refresh
  $("#j-intro").value = "A short walk after rain. A few windows, wet pavement, and the last of the light.";
  $("#j-intro").dispatchEvent(new Event("input"));
  $("#j-location").value = "Rotterdam";
  $("#j-type").value = "mixed";
  $("#j-tags").value = "walk, rain, evening, rotterdam";
  $("#j-duration").value = "03:42";

  state.journal.blocks = [
    makeBlock("images", files.slice(0, 2)),
    Object.assign(makeBlock("note"), { text: "Everything quieter for an hour, the way it gets just after rain." }),
    Object.assign(makeBlock("embed"), { url: "https://vimeo.com/76979871" }),
    makeBlock("images", files.slice(2)),
  ];
  renderCanvas();
  refreshPublishEnabled();
  setStatus(
    files.length ? "Sample loaded — drag photos or blocks to reorder, edit anything, then Publish to try it." : "Sample loaded (couldn't fetch demo photos — you appear to be offline).",
    files.length ? "ok" : ""
  );
}

function insertPoint(index) {
  const ip = document.createElement("div");
  ip.className = "insert";
  ip.innerHTML = `<button type="button" class="insert-btn" title="Add a block here">+</button>`;
  ip.querySelector(".insert-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    openInsertMenu(e.currentTarget, index);
  });
  return ip;
}

const INSERT_ITEMS = [
  { kind: "images", label: "Photos", hint: "one or many" },
  { kind: "note", label: "Note", hint: "a short line" },
  { kind: "embed", label: "Video link", hint: "Vimeo / YouTube" },
  { kind: "video", label: "Video file", hint: "small clip" },
  { kind: "divider", label: "Divider", hint: "a quiet pause" },
];
let openMenuEl = null;
function closeInsertMenu() { if (openMenuEl) { openMenuEl.remove(); openMenuEl = null; document.removeEventListener("click", closeInsertMenu); } }

/* shared popover: builds the Photos/Note/Video/Divider menu and calls onPick(kind) */
function openMenu(anchor, onPick) {
  closeInsertMenu();
  const menu = document.createElement("div");
  menu.className = "insert-menu";
  menu.innerHTML = INSERT_ITEMS.map(
    (it) => `<button type="button" data-kind="${it.kind}"><span>${it.label}</span><em>${it.hint}</em></button>`
  ).join("");
  document.body.appendChild(menu);
  const r = anchor.getBoundingClientRect();
  menu.style.top = `${window.scrollY + r.bottom + 6}px`;
  menu.style.left = `${window.scrollX + Math.min(r.left, window.innerWidth - menu.offsetWidth - 12)}px`;
  menu.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const kind = btn.dataset.kind;
      closeInsertMenu();
      onPick(kind);
    });
  });
  openMenuEl = menu;
  setTimeout(() => document.addEventListener("click", closeInsertMenu), 0);
}

/* between BLOCKS: insert a new block at the given block index */
function openInsertMenu(anchor, index) {
  openMenu(anchor, (kind) => {
    if (kind === "images") pickFiles({ accept: "image/*", multiple: true }, (fs) => insertBlockAt(index, "images", fs));
    else if (kind === "video") pickFiles({ accept: "video/*" }, (fs) => insertBlockAt(index, "video", fs));
    else { const b = insertBlockAt(index, kind); focusBlock(b.id); }
  });
}

/* between PHOTOS inside a set: Photos drop in place; anything else splits the set */
function openPhotoInsertMenu(anchor, block, rowIndex) {
  openMenu(anchor, (kind) => {
    if (kind === "images") {
      pickFiles({ accept: "image/*", multiple: true }, (fs) => { block.files.splice(rowIndex, 0, ...fs); renderCanvas(); });
    } else if (kind === "video") {
      pickFiles({ accept: "video/*" }, (fs) => splitInsert(block, rowIndex, "video", fs));
    } else {
      const b = splitInsert(block, rowIndex, kind);
      if (b) focusBlock(b.id);
    }
  });
}

/* split a photo block at rowIndex and drop a new block into the gap */
function splitInsert(block, rowIndex, kind, files) {
  const blocks = state.journal.blocks;
  const bi = blocks.indexOf(block);
  if (bi < 0) return null;
  const inserted = makeBlock(kind, files);
  if (rowIndex <= 0) {
    blocks.splice(bi, 0, inserted);
  } else if (rowIndex >= block.files.length) {
    blocks.splice(bi + 1, 0, inserted);
  } else {
    const after = block.files.slice(rowIndex);
    block.files = block.files.slice(0, rowIndex);
    const tail = makeBlock("images", after);
    tail.layout = block.layout;
    blocks.splice(bi + 1, 0, inserted, tail);
  }
  renderCanvas();
  return inserted;
}
function focusBlock(id) {
  const el = $(`.c-block[data-id="${id}"]`);
  const inp = el && (el.querySelector("textarea, input"));
  if (inp) inp.focus();
}

function renderCanvasBlock(b, idx) {
  const el = document.createElement("div");
  el.className = "c-block";
  el.dataset.id = b.id;

  const bar = `
    <div class="c-bar">
      <span class="drag-handle" draggable="true" title="Drag to reorder">⠿</span>
      <span class="c-kind">${BLOCK_LABEL[b.kind]}</span>
      <span class="c-bar-tools">
        <button type="button" class="icon-btn" data-act="up" ${idx === 0 ? "disabled" : ""} title="Move up">↑</button>
        <button type="button" class="icon-btn" data-act="down" ${idx === state.journal.blocks.length - 1 ? "disabled" : ""} title="Move down">↓</button>
        <button type="button" class="icon-btn" data-act="del" title="Remove">✕</button>
      </span>
    </div>`;

  let body = "";
  if (b.kind === "images") {
    body = `
      <div class="photo-strip" data-thumbs></div>
      <div class="c-imgtools">
        <button type="button" class="s-btn add pick">+ Add more</button>
        <span class="layout-row">
          <label>Layout</label>
          <select class="layout">
            <option value="auto"${b.layout === "auto" ? " selected" : ""}>Auto</option>
            <option value="full"${b.layout === "full" ? " selected" : ""}>Full-width</option>
            <option value="pair"${b.layout === "pair" ? " selected" : ""}>Pairs</option>
            <option value="triptych"${b.layout === "triptych" ? " selected" : ""}>Threes</option>
            <option value="grid"${b.layout === "grid" ? " selected" : ""}>Grid</option>
          </select>
        </span>
      </div>
      <input class="cap" type="text" placeholder="Caption (optional)" value="${escAttr(b.caption)}" />`;
  } else if (b.kind === "note") {
    body = `<textarea class="cap note" rows="2" placeholder="A short quiet note…">${escHtml(b.text)}</textarea>`;
  } else if (b.kind === "embed") {
    body = `
      <input class="url" type="text" placeholder="https://vimeo.com/…  or  https://youtu.be/…" value="${escAttr(b.url)}" />
      <p class="small-note embed-status"></p>
      <input class="cap" type="text" placeholder="Caption (optional)" value="${escAttr(b.caption)}" />`;
  } else if (b.kind === "video") {
    body = `
      <div class="thumbs"></div>
      <div class="c-imgtools">
        <button type="button" class="s-btn add pick">+ Choose .mp4</button>
        <button type="button" class="s-btn add pick-poster">+ Poster</button>
      </div>
      <input class="cap" type="text" placeholder="Caption (optional)" value="${escAttr(b.caption)}" />
      <p class="small-note">Keep clips small. For real films, use a link instead.</p>`;
  } else if (b.kind === "divider") {
    body = `<hr class="c-divider" />`;
  }

  el.innerHTML = bar + `<div class="c-body">${body}</div>`;
  wireCanvasBlock(el, b);
  return el;
}

function wireCanvasBlock(el, b) {
  el.querySelector('[data-act="up"]').onclick = () => moveBlock(b.id, -1);
  el.querySelector('[data-act="down"]').onclick = () => moveBlock(b.id, 1);
  el.querySelector('[data-act="del"]').onclick = () => removeBlock(b.id);

  if (b.kind === "images") {
    const strip = el.querySelector("[data-thumbs]");
    const repaint = mountPhotoStrip(strip, b.files, () => refreshPublishEnabled(), (i, anchor) => openPhotoInsertMenu(anchor, b, i));
    el.querySelector(".pick").onclick = () => pickFiles({ accept: "image/*", multiple: true }, (fs) => { b.files.push(...fs); repaint(); refreshPublishEnabled(); });
    el.querySelector(".layout").onchange = (e) => (b.layout = e.target.value);
    el.querySelector(".cap").oninput = (e) => (b.caption = e.target.value);
    attachFileDrop(el, (fs) => { const imgs = fs.filter((f) => f.type.startsWith("image/")); if (imgs.length) { b.files.push(...imgs); repaint(); refreshPublishEnabled(); } });
  } else if (b.kind === "note") {
    el.querySelector(".note").oninput = (e) => { b.text = e.target.value; refreshPublishEnabled(); };
  } else if (b.kind === "embed") {
    const status = el.querySelector(".embed-status");
    const check = () => {
      const r = parseEmbed(b.url);
      status.textContent = b.url ? (r ? `✓ ${r.provider} · ${r.id}` : "Couldn't read that link") : "";
      status.style.color = r ? "var(--green-ink)" : "var(--ink-faint)";
      refreshPublishEnabled();
    };
    el.querySelector(".url").oninput = (e) => { b.url = e.target.value; check(); };
    el.querySelector(".cap").oninput = (e) => (b.caption = e.target.value);
    check();
  } else if (b.kind === "video") {
    const thumbs = el.querySelector(".thumbs");
    const paint = () => {
      thumbs.innerHTML = "";
      if (b.file || b.src) {
        // mp4s can't render in <img>; show the poster if set, else a video tile
        const posterUrl = b.posterFile ? URL.createObjectURL(b.posterFile) : (b.poster ? "/" + b.poster : null);
        const tile = posterUrl
          ? `<span class="thumb"><img src="${posterUrl}" alt="" /></span>`
          : `<span class="thumb thumb-video">▶</span>`;
        thumbs.innerHTML = tile + `<span class="small-note">${escHtml(b.file ? b.file.name : "current video")}</span>`;
      }
    };
    el.querySelector(".pick").onclick = () => pickFiles({ accept: "video/*" }, (fs) => { b.file = fs[0]; paint(); refreshPublishEnabled(); });
    el.querySelector(".pick-poster").onclick = () => pickFiles({ accept: "image/*" }, (fs) => { b.posterFile = fs[0]; paint(); });
    el.querySelector(".cap").oninput = (e) => (b.caption = e.target.value);
    paint();
  }
}

/* ----- drag + drop sorting (blocks + photo rows, both vertical) ------------ */
function getDragAfter(container, selector, axis, coord) {
  const els = [...container.querySelectorAll(`${selector}:not(.dragging)`)];
  let best = { dist: -Infinity, el: null };
  for (const el of els) {
    const box = el.getBoundingClientRect();
    const center = axis === "y" ? box.top + box.height / 2 : box.left + box.width / 2;
    const offset = coord - center;
    if (offset < 0 && offset > best.dist) best = { dist: offset, el };
  }
  return best.el;
}
function wireBlockDnD(canvas) {
  let dragId = null;
  canvas.querySelectorAll(".drag-handle").forEach((h) => {
    h.addEventListener("dragstart", (e) => {
      const block = h.closest(".c-block");
      dragId = block.dataset.id;
      block.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      try { e.dataTransfer.setDragImage(block, 20, 20); } catch (_) {}
    });
    h.addEventListener("dragend", () => {
      canvas.querySelectorAll(".c-block").forEach((b) => b.classList.remove("dragging", "drop-before"));
      dragId = null;
    });
  });
  canvas.addEventListener("dragover", (e) => {
    if (!dragId) return;
    e.preventDefault();
    const after = getDragAfter(canvas, ".c-block", "y", e.clientY);
    canvas.querySelectorAll(".c-block").forEach((b) => b.classList.remove("drop-before"));
    if (after) after.classList.add("drop-before");
  });
  canvas.addEventListener("drop", (e) => {
    if (!dragId) return;
    e.preventDefault();
    const after = getDragAfter(canvas, ".c-block", "y", e.clientY);
    reorderBlocks(dragId, after ? after.dataset.id : null);
  });
}
/* mountPhotoStrip — a large, single-column "real size" preview of a files array.
   Vertical drag-to-reorder + remove. Used for journal photo sets and film stills.
   Container-level DnD listeners are attached once; rows are repainted on change.
   Returns a paint() so callers can refresh after adding files externally. */
function mountPhotoStrip(container, files, onChange, onInsert) {
  let from = null;
  const paint = () => {
    container.innerHTML = "";
    files.forEach((f, i) => {
      // a "+" between photos (not before the first) → opens the insert menu
      if (onInsert && i > 0) {
        const ip = document.createElement("div");
        ip.className = "insert insert-inline";
        ip.innerHTML = `<button type="button" class="insert-btn" title="Insert between photos">+</button>`;
        ip.querySelector(".insert-btn").addEventListener("click", (e) => { e.stopPropagation(); onInsert(i, e.currentTarget); });
        container.appendChild(ip);
      }
      const row = document.createElement("div");
      row.className = "photo-row";
      row.draggable = true;
      row.dataset.i = i;
      row.innerHTML =
        `<img class="big" src="${itemPreview(f)}" alt="" />` +
        `<span class="ph-grip" title="Drag to reorder">⠿</span>` +
        `<button type="button" class="ph-x" title="Remove">✕</button>` +
        `<span class="ph-n">${i + 1}</span>`;
      row.querySelector(".ph-x").onclick = (e) => { e.stopPropagation(); files.splice(i, 1); paint(); onChange && onChange(); };
      row.addEventListener("dragstart", (e) => { from = i; row.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setDragImage(row, 24, 24); } catch (_) {} });
      row.addEventListener("dragend", () => { from = null; container.querySelectorAll(".photo-row").forEach((x) => x.classList.remove("dragging", "drop-before")); });
      container.appendChild(row);
    });
  };
  container.addEventListener("dragover", (e) => {
    if (from == null) return;
    e.preventDefault();
    const after = getDragAfter(container, ".photo-row", "y", e.clientY);
    container.querySelectorAll(".photo-row").forEach((x) => x.classList.remove("drop-before"));
    if (after) after.classList.add("drop-before");
  });
  container.addEventListener("drop", (e) => {
    if (from == null) return;
    e.preventDefault();
    const after = getDragAfter(container, ".photo-row", "y", e.clientY);
    const toIdx = after ? Number(after.dataset.i) : files.length;
    const [moved] = files.splice(from, 1);
    files.splice(toIdx > from ? toIdx - 1 : toIdx, 0, moved);
    from = null;
    paint();
    onChange && onChange();
  });
  paint();
  return paint;
}

/* attach a file-drop handler to any element without hijacking its click */
function attachFileDrop(el, onFiles) {
  ["dragenter", "dragover"].forEach((ev) => el.addEventListener(ev, (e) => { if (e.dataTransfer?.types?.includes("Files")) { e.preventDefault(); el.classList.add("is-drag"); } }));
  ["dragleave", "drop"].forEach((ev) => el.addEventListener(ev, () => el.classList.remove("is-drag")));
  el.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault(); e.stopPropagation();
    onFiles(Array.from(e.dataTransfer.files));
  });
}

/* a transient <input type=file> so we don't need one per control */
function pickFiles({ accept, multiple = false }, cb) {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = accept; inp.multiple = multiple;
  inp.onchange = () => { const fs = Array.from(inp.files || []); if (fs.length) cb(fs); };
  inp.click();
}

const escHtml = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const escAttr = (s) => String(s ?? "").replace(/"/g, "&quot;");

/* A "photo item" is either a freshly uploaded File, or an existing one on disk
   represented as { src: "images/..." }. This lets the same editor create AND edit. */
const isFileItem = (it) => it instanceof File;
const itemPreview = (it) => (isFileItem(it) ? URL.createObjectURL(it) : "/" + it.src);

/* When set, we're editing an existing post (keep its slug, prune removed media). */
let editing = null;
let filmStillsRepaint = null; // assigned in init()

/* =============================================================================
   BUILD — turn the form/state into a content object + a list of files to write
   ========================================================================== */
function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }

function imageBlocksFor(srcs, layout, caption) {
  const toBlock = (list) =>
    list.length === 1 ? { type: "image_full", src: list[0], ...(caption ? { caption } : {}) }
    : list.length === 2 ? { type: "image_pair", images: list.map((src) => ({ src })), ...(caption ? { caption } : {}) }
    : { type: "image_triptych", images: list.map((src) => ({ src })) };

  if (layout === "grid") return [{ type: "gallery_grid", images: srcs.map((src) => ({ src })), ...(caption ? { caption } : {}) }];
  if (layout === "auto") {
    if (srcs.length >= 4) return [{ type: "gallery_grid", images: srcs.map((src) => ({ src })), ...(caption ? { caption } : {}) }];
    return [toBlock(srcs)];
  }
  const size = { full: 1, pair: 2, triptych: 3 }[layout] || 1;
  return chunk(srcs, size).map((c) => toBlock(c));
}

/* ----- Convert Rows → Media Blocks (Step 2 → Publish) --------------------- */
function convertRowsToMediaBlocks(rows, pathOf) {
  const media_blocks = [];

  for (const row of rows) {
    if (row.type === "image" && row.images && row.images.length > 0) {
      const images = row.images.map(img => {
        const src = pathOf("images", img.file);
        const imgData = { src };

        // Add crop data if modified from defaults
        if (img.crop && (img.crop.zoom !== 1 || img.crop.offsetX !== 0 || img.crop.offsetY !== 0)) {
          imgData.crop = {
            zoom: img.crop.zoom,
            offsetX: img.crop.offsetX,
            offsetY: img.crop.offsetY
          };
        }

        return imgData;
      });

      // Determine block type based on count and aspect ratio
      if (images.length === 1) {
        media_blocks.push({ type: "image_single", ...images[0] });
      } else if (images.length === 2) {
        media_blocks.push({ type: "image_pair", images });
      } else if (images.length === 3) {
        // Check if all are 1:1 (detail grid) or 4:3 (triptych)
        const ratios = row.images.map(img => img.ratio);
        if (ratios.every(r => r === "1:1")) {
          media_blocks.push({ type: "image_detail_grid", images });
        } else {
          media_blocks.push({ type: "image_triptych", images });
        }
      }
    } else if (row.type === "text" && row.text && row.text.trim()) {
      media_blocks.push({ type: "text_note_short", text: row.text.trim() });
    } else if (row.type === "video" && row.embed) {
      media_blocks.push({
        type: "video_embed",
        provider: row.embed.provider,
        id: row.embed.id,
        ...(row.caption ? { caption: row.caption } : {})
      });
    }
  }

  return media_blocks;
}

function buildJournal() {
  const slug = $("#j-slug").value.trim() || slugify($("#j-title").value);
  const files = [];
  let n = 0;
  const rel = (folder, file, forceBase) => {
    const ext = extOf(file.name);
    // when editing, suffix new files so they can never overwrite an existing one
    const uniq = editing ? "-" + Math.random().toString(36).slice(2, 6) : "";
    const base = forceBase || `${pad(++n)}-${slugify(stripExt(file.name)) || "img"}${uniq}`;
    const path = `${folder}/${slug}/${base}.${ext}`;
    files.push({ path, file });
    return path;
  };
  // existing items keep their path; new File uploads get written
  const pathOf = (folder, item) => (isFileItem(item) ? rel(folder, item) : item.src);

  let cover = state.journal.coverFile ? rel("images", state.journal.coverFile, "cover") : null;

  // Use rows if in Step 2, otherwise use blocks
  let media_blocks = [];
  if (state.step === 2 && state.journal.rows && state.journal.rows.length > 0) {
    // Step 2: Convert arranged rows to media blocks
    media_blocks = convertRowsToMediaBlocks(state.journal.rows, pathOf);
  } else {
    // Step 1: Build from blocks as before
    for (const b of state.journal.blocks) {
      if (b.kind === "images" && b.files.length) {
        const srcs = b.files.map((it) => pathOf("images", it));
        media_blocks.push(...imageBlocksFor(srcs, b.layout, b.caption.trim()));
      } else if (b.kind === "note" && b.text.trim()) {
        media_blocks.push({ type: "text_note_short", text: b.text.trim() });
      } else if (b.kind === "embed") {
        const r = parseEmbed(b.url);
        if (r) media_blocks.push({ type: "video_embed", provider: r.provider, id: r.id, ...(b.caption.trim() ? { caption: b.caption.trim() } : {}) });
      } else if (b.kind === "video" && (b.file || b.src)) {
        const src = b.file ? rel("videos", b.file) : b.src;
        const poster = b.posterFile ? rel("images", b.posterFile) : (b.poster || cover || undefined);
        media_blocks.push({ type: "video_native", src, poster, ...(b.caption.trim() ? { caption: b.caption.trim() } : {}) });
      } else if (b.kind === "divider") {
        media_blocks.push({ type: "divider" });
      }
    }
  }

  if (!cover) {
    // prefer the original cover if it's still in the post, else the first image
    const imgSrcs = [];
    for (const mb of media_blocks) {
      if (mb.type === "image_full") imgSrcs.push(mb.src);
      else if (mb.images) for (const im of mb.images) imgSrcs.push(im.src);
    }
    cover = (state.journal.coverSrc && imgSrcs.includes(state.journal.coverSrc)) ? state.journal.coverSrc : (imgSrcs[0] || null);
  }

  const date = $("#j-date").value || todayISO();
  const entry = {
    title: $("#j-title").value.trim(),
    slug,
    date,
    year: Number(date.slice(0, 4)),
    location_name: $("#j-location").value.trim() || undefined,
    country: $("#j-country").value.trim() || undefined,
    entry_type: $("#j-type").value,
    intro: $("#j-intro").value.trim() || null,
    cover_image: cover,
    tags: tagList($("#j-tags").value),
    camera: $("#j-camera").value.trim() || undefined,
    duration: $("#j-duration").value.trim() || undefined,
    featured: $("#j-featured").checked,
    published: true,
    media_blocks,
  };
  // strip undefined keys for clean JSON
  Object.keys(entry).forEach((k) => entry[k] === undefined && delete entry[k]);
  return { entry, files, slug };
}

function buildFilm() {
  const slug = $("#f-slug").value.trim() || slugify($("#f-title").value);
  const files = [];
  let n = 0;
  const rel = (folder, file, forceBase) => {
    const ext = extOf(file.name);
    const uniq = editing ? "-" + Math.random().toString(36).slice(2, 6) : "";
    const base = forceBase || `${pad(++n)}-${slugify(stripExt(file.name)) || "img"}${uniq}`;
    const path = `${folder}/${slug}/${base}.${ext}`;
    files.push({ path, file });
    return path;
  };

  const poster = state.film.posterFile ? rel("images", state.film.posterFile, "poster") : (state.film.posterSrc || null);
  let video_url = null, embed = null;
  if (state.film.vsrc === "embed") embed = parseEmbed($("#f-embed").value);
  else if (state.film.videoFile) video_url = rel("videos", state.film.videoFile);
  else if (state.film.videoSrc) video_url = state.film.videoSrc;

  const stills = state.film.stills.map((it) => (isFileItem(it) ? rel("images", it) : it.src));
  const date = $("#f-date").value || todayISO();

  const entry = {
    title: $("#f-title").value.trim(),
    slug,
    date,
    duration: $("#f-duration").value.trim() || undefined,
    location_name: $("#f-location").value.trim() || undefined,
    intro: $("#f-intro").value.trim() || null,
    poster_image: poster,
    video_url: video_url || null,
    embed: embed || null,
    tags: tagList($("#f-tags").value),
    related_journal_slug: $("#f-related").value.trim() || undefined,
    featured: $("#f-featured").checked,
    stills,
  };
  Object.keys(entry).forEach((k) => entry[k] === undefined && delete entry[k]);
  return { entry, files, slug };
}

/* =============================================================================
   VALIDATION
   ========================================================================== */
function validate() {
  if (state.mode === "journal") {
    const title = $("#j-title").value.trim();

    // Check media in both Step 1 (blocks) and Step 2 (rows)
    const hasBlockMedia = state.journal.coverFile || state.journal.coverSrc || state.journal.blocks.some(
      (b) => (b.kind === "images" && b.files.length) || (b.kind === "embed" && parseEmbed(b.url)) || (b.kind === "video" && (b.file || b.src)) || (b.kind === "note" && b.text.trim())
    );
    const hasRowMedia = state.journal.rows && state.journal.rows.length > 0;
    const hasMedia = hasBlockMedia || hasRowMedia;

    if (!title) return "Add a title.";
    if (!hasMedia) return "Add at least one photo, note, or video.";
    return null;
  } else {
    const title = $("#f-title").value.trim();
    if (!title) return "Add a film title.";
    if (!state.film.posterFile && !state.film.posterSrc) return "Add a poster image.";
    if (state.film.vsrc === "embed" && !parseEmbed($("#f-embed").value)) return "Add a valid Vimeo/YouTube link.";
    if (state.film.vsrc === "file" && !state.film.videoFile && !state.film.videoSrc) return "Choose a video file.";
    return null;
  }
}

function refreshContinueButton() {
  const btn = $("#continue-to-arrange");
  if (!btn) return;
  const hasImages = state.journal.blocks.some(b => b.kind === "images" && b.files.length);
  btn.disabled = !hasImages;
}

function refreshPublishEnabled() {
  const reason = validate();
  $("#publish-btn").disabled = Boolean(reason);
  // Tell the user *why* Publish is off (e.g. "Add a title") instead of a dead button.
  // Only touch the status line when it's idle so we don't clobber publish/error messages.
  const st = $("#status");
  if (reason) {
    if (st.className === "status" || st.className === "status hint") {
      st.textContent = reason;
      st.className = "status hint";
    }
  } else if (st.className === "status hint") {
    st.textContent = "";
    st.className = "status";
  }
}

/* =============================================================================
   PUBLISH
   ========================================================================== */
/* read a File as base64 (chunked, safe for large images) */
async function fileToBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

async function publish() {
  const problem = validate();
  if (problem) { setStatus(problem, "err"); return; }

  const { entry, files, slug } = state.mode === "journal" ? buildJournal() : buildFilm();
  const collection = state.mode === "journal" ? "journals" : "films";
  const wasEdit = !!editing;

  // ----- ONLINE: commit straight to GitHub → Netlify deploys -----
  if (ONLINE) {
    if (!ghToken.has()) { openGhModal(); return; }
    setStatus(wasEdit ? "Saving to GitHub…" : "Publishing to GitHub…");
    try {
      const ghFiles = await Promise.all(files.map(async ({ path, file }) => ({ path, data: await fileToBase64(file) })));
      await ghCommit({ collection, entry, files: ghFiles, prune: wasEdit, message: `${wasEdit ? "Edit" : "Publish"}: ${slug}` });
      setStatus("");
      if (wasEdit) exitEditMode();
      showDoneLive(entry, slug);
    } catch (e) {
      setStatus("Publish failed: " + (e?.message || e), "err");
    }
    return;
  }

  setStatus(wasEdit ? "Saving…" : "Publishing…");
  // Preferred path: the local save server writes everything to disk (any browser).
  try {
    const payload = {
      collection,
      entry,
      prune: wasEdit, // when editing, delete photos that were removed from the post
      files: await Promise.all(files.map(async ({ path, file }) => ({ path, data: await fileToBase64(file) }))),
    };
    const res = await fetch("/api/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatus("");
      if (wasEdit) exitEditMode();
      // Only clear the inbox photos this post actually used. Anything still
      // waiting stays put — otherwise saving an edit to an unrelated post would
      // sweep away a batch you were only part way through arranging.
      const usedNames = new Set(files.map((f) => f.file && f.file.name).filter(Boolean));
      const consumed = inboxPending.filter((n) => usedNames.has(n));
      await consumeInbox(consumed, entry.title);
      inboxPending = inboxPending.filter((n) => !usedNames.has(n));
      showDone(entry, slug, files, true, wasEdit);
      return;
    }
    if (res.status !== 404) {
      const r = await res.json().catch(() => ({}));
      setStatus("Publish failed: " + (r.error || ("server error " + res.status)), "err");
      return;
    }
    // 404 = plain file server without the save endpoint → fall through to download
  } catch (_) {
    // no save server reachable → fall through to download
  }

  // Fallback: download the media + hand over the JSON to paste in.
  setStatus("");
  for (const { path, file } of files) downloadBlob(file, path.split("/").pop());
  showDone(entry, slug, files, false);
}

function setStatus(msg, kind = "") {
  const el = $("#status");
  el.textContent = msg;
  el.className = "status" + (kind ? " " + kind : "");
}

function exitEditMode() {
  editing = null;
  ["#j-slug", "#f-slug"].forEach((s) => { const el = $(s); if (el) el.disabled = false; });
  $("#publish-btn").textContent = "Publish";
  $("#editing-banner").classList.add("is-hidden");
}

function showDone(entry, slug, files, wroteToDisk, wasEdit) {
  const view = state.mode === "journal" ? `index.html#/journals/${slug}` : `index.html#/films/${slug}`;
  $("#done-view").href = view;
  $("#done-title").textContent = wroteToDisk ? (wasEdit ? "Saved ✓" : "Published ✓") : "Ready to drop in";
  if (wroteToDisk) {
    $("#done-body").innerHTML = `
      <p>${wasEdit ? "Updated" : "Saved"} <strong>${slug}</strong>${files.length ? ` and wrote ${files.length} new file${files.length === 1 ? "" : "s"}` : ""}.</p>
      <p>Preview it now. When you're happy, redeploy (drag the folder to Netlify, or push to git).</p>`;
  } else {
    const folderHint = files.length
      ? `<p>Your ${files.length} downloaded file${files.length === 1 ? "" : "s"} go into <code>images/${slug}/</code> (and <code>videos/${slug}/</code> for clips).</p>`
      : "";
    $("#done-body").innerHTML = `
      <p>This browser can't write files directly. ${folderHint}</p>
      <p>Then paste this object into the <code>"${state.mode === "journal" ? "journals" : "films"}"</code> array in <code>content.json</code>:</p>
      <textarea readonly id="done-json">${escHtml(JSON.stringify(entry, null, 2))}</textarea>
      <button type="button" id="copy-json" class="s-btn s-btn-ghost" style="margin-top:.6rem">Copy JSON</button>`;
  }
  $("#done").classList.remove("is-hidden");
  const copy = $("#copy-json");
  if (copy) copy.onclick = () => { navigator.clipboard?.writeText(JSON.stringify(entry, null, 2)); copy.textContent = "Copied ✓"; };
}

/* Done modal after an online publish — it's committed; Netlify is building. */
function showDoneLive(entry, slug) {
  $("#done-view").href = state.mode === "journal" ? `index.html#/journals/${slug}` : `index.html#/films/${slug}`;
  $("#done-title").textContent = "Published live ✓";
  $("#done-body").innerHTML = `
    <p>Saved <strong>${escHtml(entry.title || slug)}</strong> to GitHub. Your site is rebuilding now — it'll be live in about a minute.</p>`;
  $("#done").classList.remove("is-hidden");
}

/* =============================================================================
   GITHUB CONNECT (online mode) — paste a fine-grained token once per device
   ========================================================================== */
function openGhModal() {
  $("#gh-modal").classList.remove("is-hidden");
  const input = $("#gh-token-input");
  input.value = ghToken.get();
  $("#gh-status").textContent = "";
  $("#gh-status").className = "field-status";
  setTimeout(() => input.focus(), 0);
}
function closeGhModal() { $("#gh-modal").classList.add("is-hidden"); }

async function saveGhToken() {
  const val = $("#gh-token-input").value.trim();
  const st = $("#gh-status");
  if (!val) { st.textContent = "Paste your token first."; st.className = "field-status err"; return; }
  ghToken.set(val);
  st.textContent = "Checking…"; st.className = "field-status";
  try {
    const info = await ghVerify();
    st.textContent = `Connected to ${info.name} ✓`; st.className = "field-status ok";
    updateConnUI("on", `Publishing live · ${ghConfig.repo}`);
    setTimeout(closeGhModal, 700);
  } catch (e) {
    ghToken.clear();
    st.textContent = "That token didn't work: " + (e?.message || e); st.className = "field-status err";
  }
}

/* =============================================================================
   MODE + STATIC FIELD WIRING
   ========================================================================== */
function setMode(mode) {
  state.mode = mode;
  $$(".mode-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.mode === mode));

  // Hide all views
  $("#journal-form").classList.toggle("is-hidden", mode !== "journal");
  $("#arrange-view").classList.toggle("is-hidden", mode !== "journal" || state.step !== 2);
  $("#film-form").classList.toggle("is-hidden", mode !== "film");
  $("#posts-view").classList.toggle("is-hidden", mode !== "posts");
  $(".action-bar").classList.toggle("is-hidden", mode === "posts"); // no Publish in the manager

  // Reset to Step 1 when switching modes
  if (mode === "journal") {
    state.step = 1;
    $("#journal-form").classList.remove("is-hidden");
    $("#arrange-view").classList.add("is-hidden");
  }

  if (mode === "posts") renderPosts();
  else refreshPublishEnabled();
}

/* =============================================================================
   POSTS MANAGER — list / edit text / delete (with media)
   ========================================================================== */
const typeLabelShort = (t) => ({ photo: "Photo", film: "Film", mixed: "Mixed" }[t] || "Photo");
function fmtDateShort(iso) {
  const d = new Date((iso || "") + "T00:00:00");
  return isNaN(d) ? (iso || "") : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

async function renderPosts() {
  const view = $("#posts-view");
  view.innerHTML = `<p class="posts-intro">Loading…</p>`;
  let data = { journals: [], films: [] };
  try {
    const r = await fetch("/content.json", { cache: "no-store" });
    if (r.ok) data = await r.json();
  } catch (_) { /* ignore */ }

  const all = [
    ...(data.journals || []).map((e) => ({ e, coll: "journals" })),
    ...(data.films || []).map((e) => ({ e, coll: "films" })),
  ];
  if (!all.length) {
    view.innerHTML = `<p class="posts-empty">No posts yet — make one in the <strong>Journal entry</strong> tab.</p>`;
    return;
  }

  view.innerHTML = `
    <p class="posts-intro">Your published posts. <strong>Edit</strong> the text, or <strong>Delete</strong> a post (this also removes its photos). To change photos, delete and re-create.</p>
    <div class="post-list"></div>`;
  const list = view.querySelector(".post-list");

  all.forEach(({ e, coll }) => {
    const cover = coll === "films" ? e.poster_image : e.cover_image;
    const meta = [fmtDateShort(e.date), coll === "films" ? "Film" : typeLabelShort(e.entry_type)].filter(Boolean).join(" · ");
    const row = document.createElement("div");
    row.className = "post-row";
    row.innerHTML = `
      <div class="post-thumb">${cover ? `<img src="/${escAttr(cover)}" alt="" loading="lazy" />` : `<span class="post-thumb-blank">▢</span>`}</div>
      <div class="post-main">
        <p class="post-title">${escHtml(e.title || "Untitled")}</p>
        <p class="post-meta">${escHtml(meta)}</p>
      </div>
      <div class="post-actions">
        <button type="button" class="s-btn post-edit">Edit</button>
        <button type="button" class="s-btn post-del">Delete</button>
      </div>`;
    list.appendChild(row);

    row.querySelector(".post-del").onclick = async () => {
      if (!confirm(`Delete “${e.title || e.slug}”? This removes the post and its photos.`)) return;
      try {
        if (ONLINE) {
          if (!ghToken.has()) { openGhModal(); return; }
          await ghCommit({ collection: coll, entry: e, deleteSlug: e.slug, message: `Delete: ${e.slug}` });
          renderPosts();
          return;
        }
        const res = await fetch("/api/delete", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collection: coll, slug: e.slug }),
        });
        if (res.ok) renderPosts();
        else alert("Delete failed — is the server (serve.py) running?");
      } catch (err) { alert("Delete failed: " + (err?.message || err)); }
    };

    row.querySelector(".post-edit").onclick = () => loadEntryIntoEditor(e, coll);
  });
}

/* =============================================================================
   EDIT — load an existing post back into the full composer (text + media)
   ========================================================================== */
function blockFromMedia(mb) {
  const imgs = (mb.images || []).map((i) => ({ src: i.src }));
  if (mb.type === "image_full") { const b = makeBlock("images"); b.files = mb.src ? [{ src: mb.src }] : []; b.layout = "full"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "image_single") { const b = makeBlock("images"); b.files = mb.src ? [{ src: mb.src }] : []; b.layout = "full"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "image_pair") { const b = makeBlock("images"); b.files = imgs; b.layout = "pair"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "image_triptych") { const b = makeBlock("images"); b.files = imgs; b.layout = "triptych"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "image_detail_grid") { const b = makeBlock("images"); b.files = imgs; b.layout = "triptych"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "gallery_grid") { const b = makeBlock("images"); b.files = imgs; b.layout = "grid"; b.caption = mb.caption || ""; return b; }
  if (mb.type === "text_note_short") { const b = makeBlock("note"); b.text = mb.text || ""; return b; }
  if (mb.type === "divider") return makeBlock("divider");
  if (mb.type === "video_embed") { const b = makeBlock("embed"); b.url = mb.provider === "vimeo" ? `https://vimeo.com/${mb.id}` : `https://youtu.be/${mb.id}`; b.caption = mb.caption || ""; return b; }
  if (mb.type === "video_native") { const b = makeBlock("video"); b.file = null; b.src = mb.src || null; b.poster = mb.poster || null; b.caption = mb.caption || ""; return b; }
  return null;
}

function loadEntryIntoEditor(e, coll) {
  // Opening a post replaces whatever is on the canvas. Say so first, rather
  // than silently throwing away photos someone was in the middle of arranging.
  const draftPhotos = state.journal.blocks
    .filter((b) => b.kind === "images")
    .reduce((n, b) => n + b.files.filter(isFileItem).length, 0);
  if (!editing && draftPhotos > 0) {
    const ok = confirm(
      `You have ${draftPhotos} photo${draftPhotos === 1 ? "" : "s"} in an unsaved post.\n\n` +
      `Opening "${e.title || e.slug}" will clear them from the editor. ` +
      `They stay in your Lightroom inbox, so you can start again from the banner.\n\nOpen anyway?`
    );
    if (!ok) return;
  }
  // Those photos belong to the draft being abandoned, not to the post being
  // opened — let go of them so publishing this one can't consume them.
  inboxPending = [];

  if (coll === "films") {
    $("#f-title").value = e.title || "";
    state.film.slugTouched = true;
    $("#f-slug").value = e.slug;
    $("#f-date").value = e.date || todayISO();
    $("#f-duration").value = e.duration || "";
    $("#f-location").value = e.location_name || "";
    $("#f-intro").value = e.intro || "";
    $("#f-tags").value = (e.tags || []).join(", ");
    $("#f-related").value = e.related_journal_slug || "";
    $("#f-featured").checked = !!e.featured;
    state.film.posterFile = null; state.film.posterSrc = e.poster_image || null;
    $("#f-poster-preview").innerHTML = state.film.posterSrc ? `<img src="/${escAttr(state.film.posterSrc)}" alt="" />` : "";
    state.film.videoFile = null; state.film.videoSrc = e.video_url || null;
    state.film.stills = (e.stills || []).map((s) => ({ src: s }));
    if (e.embed && e.embed.id) { state.film.vsrc = "embed"; $("#f-embed").value = e.embed.provider === "vimeo" ? `https://vimeo.com/${e.embed.id}` : `https://youtu.be/${e.embed.id}`; }
    else if (e.video_url) { state.film.vsrc = "file"; }
    $$("[data-vsrc]").forEach((x) => x.classList.toggle("is-active", x.dataset.vsrc === state.film.vsrc));
    $("#f-embed-wrap").classList.toggle("is-hidden", state.film.vsrc !== "embed");
    $("#f-file-wrap").classList.toggle("is-hidden", state.film.vsrc !== "file");
    if (filmStillsRepaint) filmStillsRepaint();
    setMode("film");
  } else {
    $("#j-title").value = e.title || "";
    state.journal.slugTouched = true;
    $("#j-slug").value = e.slug;
    $("#j-date").value = e.date || todayISO();
    $("#j-location").value = e.location_name || "";
    $("#j-country").value = e.country || "";
    $("#j-type").value = e.entry_type || "photo";
    $("#j-intro").value = e.intro || "";
    $("#j-tags").value = (e.tags || []).join(", ");
    $("#j-camera").value = e.camera || "";
    $("#j-duration").value = e.duration || "";
    $("#j-featured").checked = !!e.featured;
    state.journal.coverFile = null;
    state.journal.coverSrc = e.cover_image || null;
    state.journal.blocks = (e.media_blocks || []).map(blockFromMedia).filter(Boolean);

    // Reset Step 2 state when loading an entry for editing
    state.step = 1;
    state.journal.rows = [];
    state.journal.library = [];
    state.journal.videoLibrary = [];

    setMode("journal");
    renderCanvas();
    $("#j-intro").dispatchEvent(new Event("input"));
  }
  editing = { slug: e.slug, coll };
  enterEditMode(e.title || e.slug);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function enterEditMode(title) {
  // lock the slug (changing it would orphan the post's files), relabel Publish, show a banner
  ["#j-slug", "#f-slug"].forEach((s) => { const el = $(s); if (el) el.disabled = true; });
  $("#publish-btn").textContent = "Save changes";
  const banner = $("#editing-banner");
  banner.classList.remove("is-hidden");
  banner.innerHTML = `Editing <strong>${escHtml(title)}</strong> <button type="button" id="edit-cancel" class="s-btn s-btn-ghost">New post instead</button>`;
  $("#edit-cancel").onclick = () => location.reload();
}

function wireDropzone(zoneSel, { accept, multiple = false }, onFiles) {
  const zone = $(zoneSel);
  const open = () => pickFiles({ accept, multiple }, onFiles);
  zone.addEventListener("click", open);
  ["dragover", "dragenter"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("is-drag"); }));
  ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove("is-drag")));
  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    const fs = Array.from(e.dataTransfer?.files || []).filter((f) => f.type.match(accept.replace("*", "")));
    if (fs.length) onFiles(multiple ? fs : [fs[0]]);
  });
}
function showPreview(sel, file) {
  $(sel).innerHTML = file ? `<img src="${URL.createObjectURL(file)}" alt="" />` : "";
}

/* =============================================================================
   STEP 2: ARRANGE & EDIT
   ========================================================================== */

/* ----- Helper: Convert File to Data URL ------------------------------------ */
function fileToDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

/* ----- Step Navigation ----------------------------------------------------- */
async function goToStep(stepNum) {
  state.step = stepNum;

  if (stepNum === 1) {
    $("#journal-form").classList.remove("is-hidden");
    $("#arrange-view").classList.add("is-hidden");
    document.body.classList.remove("arranging");
    $("#arrange-view").style.height = "";
  } else if (stepNum === 2) {
    $("#journal-form").classList.add("is-hidden");
    $("#arrange-view").classList.remove("is-hidden");
    document.body.classList.add("arranging");
    window.scrollTo({ top: 0, behavior: "instant" });

    // Show spinner
    $("#arrange-spinner").classList.remove("is-hidden");
    $("#preview-content").style.opacity = "0";

    // Wait a tick so spinner renders
    await new Promise(r => setTimeout(r, 50));

    // Convert blocks to rows on first entry OR when new blocks added
    if (state.journal.rows.length === 0 || needsConversion()) {
      await convertBlocksToRows();
    }

    // Render and hide spinner
    renderArrangeView();
    $("#arrange-spinner").classList.add("is-hidden");
    $("#preview-content").style.opacity = "1";

    // The Step 1 title field is hidden here, so mirror it into the header and
    // re-check Publish — otherwise a missing title silently disables the button.
    syncArrangeTitle();
    refreshPublishEnabled();
    sizeArrangeView();
  }
}

/* Give the arrange canvas exactly the space left between whatever sits above it
   and the action bar, so the buttons land at the bottom of the screen and the
   editing area gets the rest. A fixed height can't do this — the tabs, the
   editing banner and the Lightroom banner all change how much room is left. */
function sizeArrangeView() {
  const view = $("#arrange-view");
  if (!view || state.step !== 2 || view.classList.contains("is-hidden")) return;
  const top = view.getBoundingClientRect().top + window.scrollY;
  const bar = $(".action-bar")?.offsetHeight || 0;
  const available = window.innerHeight - top - bar;
  view.style.height = Math.max(420, available) + "px";
}
function syncArrangeTitle() {
  const src = $("#j-title");
  const mirror = $("#arrange-title-input");
  if (src && mirror) mirror.value = src.value;
}

function needsConversion() {
  // Check if there are new blocks that aren't in rows or library
  const existingImageIds = new Set();
  state.journal.rows.forEach(row => {
    if (row.type === "image") row.images.forEach(img => existingImageIds.add(img.id));
  });
  state.journal.library.forEach(img => existingImageIds.add(img.id));

  for (const block of state.journal.blocks) {
    if (block.kind === "images" && block.files.length > 0) {
      // If any file doesn't have an ID match, we need conversion
      return true;
    }
  }
  return false;
}

/* ----- Data Conversion: Blocks → Rows ------------------------------------- */
async function convertBlocksToRows() {
  const rows = [];
  let totalImages = 0;

  // Count total images for progress
  state.journal.blocks.forEach(block => {
    if (block.kind === "images") totalImages += block.files.length;
  });

  let processed = 0;
  const spinnerText = $("#arrange-spinner-text");

  for (const block of state.journal.blocks) {
    if (block.kind === "images" && block.files.length) {
      // Convert files to image objects with data URLs
      const images = [];

      for (const file of block.files) {
        processed++;
        if (totalImages > 3) {
          spinnerText.textContent = `Converting images ${processed}/${totalImages}...`;
        }

        let src;
        if (file instanceof File) {
          // New upload - convert to data URL
          src = await fileToDataURL(file);
        } else if (file.src) {
          // Published image with path - use path directly
          src = "/" + file.src;
        } else {
          console.warn('Unknown file format:', file);
          src = "";
        }

        images.push({
          id: uid(),
          file,
          src,
          ratio: "4:3", // default
          crop: { zoom: 1, offsetX: 0, offsetY: 0 }
        });

        // Batch conversion: process 3 at a time, then pause
        if (processed % 3 === 0 && processed < totalImages) {
          await new Promise(r => setTimeout(r, 10));
        }
      }

      // Split into rows of max 3 images
      for (let i = 0; i < images.length; i += 3) {
        rows.push({
          type: "image",
          images: images.slice(i, i + 3)
        });
      }
    } else if (block.kind === "note") {
      rows.push({
        type: "text",
        text: block.text || "Type your note here..."
      });
    } else if (block.kind === "embed" && block.url) {
      const embed = parseEmbed(block.url);
      if (embed) {
        rows.push({
          type: "video",
          embed,
          caption: block.caption || ""
        });
      }
    }
  }

  state.journal.rows = rows;
  // Keep existing library items, don't reset
  if (!state.journal.library) state.journal.library = [];
  if (!state.journal.videoLibrary) state.journal.videoLibrary = [];
}

/* ----- Render Arrange View ------------------------------------------------- */
function renderArrangeView() {
  renderLibrary();
  renderPreview();
}

/* ----- Render Library Panel ------------------------------------------------ */
function renderLibrary() {
  const lib = $("#library-content");
  lib.innerHTML = "";

  // Render images in library
  state.journal.library.forEach(img => {
    const item = document.createElement("div");
    item.className = "library-item";
    item.draggable = true;
    item.innerHTML = `<img src="${img.src}" alt="" />`;

    item.addEventListener("dragstart", (e) => {
      draggedImage = img;
      dragSource = "library";
      item.classList.add("dragging");
    });
    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");
      draggedImage = null;
      dragSource = null;
    });

    lib.appendChild(item);
  });

  // Render videos in library
  state.journal.videoLibrary.forEach(vid => {
    const item = document.createElement("div");
    item.className = "library-item";
    item.draggable = true;
    item.innerHTML = `<div class="video-card"><div class="video-card-icon">▶</div><div>Video clip</div></div>`;

    item.addEventListener("dragstart", (e) => {
      draggedVideo = vid;
      dragSource = "library";
      item.classList.add("dragging");
    });
    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");
      draggedVideo = null;
      dragSource = null;
    });

    lib.appendChild(item);
  });

  if (state.journal.library.length === 0 && state.journal.videoLibrary.length === 0) {
    lib.innerHTML = '<p style="padding:1rem;font-size:0.85rem;color:var(--ink-faint);text-align:center;">Unused media will appear here</p>';
  }
}

/* ----- Render Preview Panel ------------------------------------------------ */
function renderPreview() {
  const preview = $("#preview-content");
  preview.innerHTML = "";

  const blocks = document.createElement("div");
  blocks.className = "preview-blocks";

  // Start drop zone
  blocks.appendChild(createDropZone(0));

  state.journal.rows.forEach((row, idx) => {
    if (row.type === "image") {
      blocks.appendChild(createImageRow(row, idx));
    } else if (row.type === "text") {
      blocks.appendChild(createTextBlock(row, idx));
    } else if (row.type === "video") {
      blocks.appendChild(createVideoBlock(row, idx));
    }

    // Drop zone after each row
    blocks.appendChild(createDropZone(idx + 1));

    // Add text button after each row
    const addBtn = document.createElement("button");
    addBtn.className = "add-text-btn";
    addBtn.textContent = "+ Add Text";
    addBtn.onclick = () => {
      state.journal.rows.splice(idx + 1, 0, {
        type: "text",
        text: "Type your note here..."
      });
      renderArrangeView();
    };
    blocks.appendChild(addBtn);
  });

  preview.appendChild(blocks);
}

/* ----- Drag State ---------------------------------------------------------- */
let draggedImage = null;
let draggedVideo = null;
let dragSource = null; // "library" or "row"

/* ----- Helper: Update Image Transform -------------------------------------- */
function updateImageTransform(imgEl, crop) {
  imgEl.style.transform = `scale(${crop.zoom})`;
  imgEl.style.transformOrigin = `${50 + crop.offsetX}% ${50 + crop.offsetY}%`;
}

/* ----- Create Image Row ---------------------------------------------------- */
function createImageRow(row, rowIdx) {
  const rowEl = document.createElement("div");
  rowEl.className = "image-row";

  row.images.forEach((img, imgIdx) => {
    // Drop zone before image
    rowEl.appendChild(createRowDropZone(rowIdx, imgIdx));

    // Image cell
    const cell = document.createElement("div");
    cell.className = "img-cell";
    cell.draggable = true;
    cell.dataset.ratio = img.ratio;

    const imgEl = document.createElement("img");
    imgEl.src = img.src;
    imgEl.alt = "";

    // Apply crop transform
    if (img.crop && (img.crop.zoom !== 1 || img.crop.offsetX !== 0 || img.crop.offsetY !== 0)) {
      updateImageTransform(imgEl, img.crop);
    }

    cell.appendChild(imgEl);

    // Controls
    const controls = document.createElement("div");
    controls.className = "img-controls";
    controls.innerHTML = `
      <div class="aspect-group">
        <button class="aspect-btn ${img.ratio === '4:3' ? 'active' : ''}" data-ratio="4:3" title="4:3">▭</button>
        <button class="aspect-btn ${img.ratio === '1:1' ? 'active' : ''}" data-ratio="1:1" title="1:1">□</button>
        <button class="aspect-btn ${img.ratio === '3:4' ? 'active' : ''}" data-ratio="3:4" title="3:4">▯</button>
        <button class="crop-btn" title="Crop">✂️</button>
      </div>
      <button class="delete-btn" title="Delete">×</button>
    `;

    // Crop controls
    const cropControls = document.createElement("div");
    cropControls.className = "crop-controls";
    cropControls.innerHTML = `
      <label>Zoom: <input type="range" min="1" max="2" step="0.1" value="${img.crop.zoom}" class="zoom-slider" /></label>
      <button class="done-crop-btn">Done</button>
    `;

    cell.appendChild(controls);
    cell.appendChild(cropControls);

    // Aspect ratio buttons
    controls.querySelectorAll(".aspect-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        img.ratio = btn.dataset.ratio;
        renderArrangeView();
      };
    });

    // Crop button
    controls.querySelector(".crop-btn").onclick = (e) => {
      e.stopPropagation();
      const isCropping = cell.classList.toggle("cropping");
      // Disable dragging when in crop mode
      cell.draggable = !isCropping;
    };

    // Crop slider
    const zoomSlider = cropControls.querySelector(".zoom-slider");
    zoomSlider.oninput = () => {
      img.crop.zoom = parseFloat(zoomSlider.value);
      updateImageTransform(imgEl, img.crop);
    };

    // Crop pan - drag to reposition image within frame
    let isPanning = false;
    imgEl.addEventListener("mousedown", (e) => {
      if (!cell.classList.contains("cropping")) return;
      e.preventDefault();
      isPanning = true;

      const startX = e.clientX;
      const startY = e.clientY;
      const startOffsetX = img.crop.offsetX;
      const startOffsetY = img.crop.offsetY;

      // Show cursor feedback
      cell.style.cursor = "grabbing";

      const onMove = (e) => {
        if (!isPanning) return;
        // More sensitive movement - divide by 2 instead of 5
        const dx = (e.clientX - startX) / 2;
        const dy = (e.clientY - startY) / 2;
        img.crop.offsetX = Math.max(-50, Math.min(50, startOffsetX + dx));
        img.crop.offsetY = Math.max(-50, Math.min(50, startOffsetY + dy));
        updateImageTransform(imgEl, img.crop);
      };

      const onUp = () => {
        isPanning = false;
        cell.style.cursor = "move";
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });

    // Done cropping
    cropControls.querySelector(".done-crop-btn").onclick = (e) => {
      e.stopPropagation();
      cell.classList.remove("cropping");
      cell.draggable = true; // Re-enable dragging
    };

    // Delete button
    controls.querySelector(".delete-btn").onclick = (e) => {
      e.stopPropagation();
      row.images.splice(imgIdx, 1);
      if (row.images.length === 0) {
        state.journal.rows.splice(rowIdx, 1);
      }
      state.journal.library.push(img);
      renderArrangeView();
    };

    // Drag handlers - disable when cropping
    cell.addEventListener("dragstart", (e) => {
      if (cell.classList.contains("cropping")) {
        e.preventDefault();
        return;
      }
      draggedImage = { img, rowIdx, imgIdx };
      dragSource = "row";
      cell.classList.add("dragging");
      rowEl.classList.add("dragging-over");
    });

    cell.addEventListener("dragend", () => {
      cell.classList.remove("dragging");
      rowEl.classList.remove("dragging-over");
      draggedImage = null;
      dragSource = null;
      // Remove all active states
      document.querySelectorAll(".row-drop.active, .drop-zone.active").forEach(el => el.classList.remove("active"));
    });

    rowEl.appendChild(cell);
  });

  // Final drop zone in row
  rowEl.appendChild(createRowDropZone(rowIdx, row.images.length));

  return rowEl;
}

/* ----- Create Row Drop Zone (within image row) ----------------------------- */
function createRowDropZone(rowIdx, imgIdx) {
  const zone = document.createElement("div");
  zone.className = "row-drop";
  zone.textContent = "+";

  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    if (draggedImage || draggedVideo) {
      zone.classList.add("active");
    }
  });

  zone.addEventListener("dragleave", () => {
    zone.classList.remove("active");
  });

  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("active");

    if (draggedImage) {
      const row = state.journal.rows[rowIdx];
      if (!row || row.type !== "image") return;

      if (dragSource === "library") {
        // Add from library
        if (row.images.length >= 3) return; // Max 3 per row
        row.images.splice(imgIdx, 0, draggedImage);
        state.journal.library = state.journal.library.filter(i => i.id !== draggedImage.id);
      } else if (dragSource === "row") {
        // Move within or between rows
        const { img, rowIdx: fromRowIdx, imgIdx: fromImgIdx } = draggedImage;
        const fromRow = state.journal.rows[fromRowIdx];

        if (fromRowIdx === rowIdx && fromImgIdx === imgIdx) return; // Same position

        // Remove from source
        fromRow.images.splice(fromImgIdx, 1);
        if (fromRow.images.length === 0 && fromRowIdx !== rowIdx) {
          state.journal.rows.splice(fromRowIdx, 1);
          // Adjust target index if we removed a row before it
          if (fromRowIdx < rowIdx) rowIdx--;
        }

        // Add to target
        const targetRow = state.journal.rows[rowIdx];
        if (targetRow && targetRow.type === "image" && targetRow.images.length < 3) {
          targetRow.images.splice(imgIdx, 0, img);
        }
      }

      renderArrangeView();
    }
  });

  return zone;
}

/* ----- Create Drop Zone (between rows) ------------------------------------- */
function createDropZone(insertIdx) {
  const zone = document.createElement("div");
  zone.className = "drop-zone";

  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    if (draggedImage || draggedVideo) {
      zone.classList.add("active");
    }
  });

  zone.addEventListener("dragleave", () => {
    zone.classList.remove("active");
  });

  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("active");

    if (draggedImage) {
      if (dragSource === "library") {
        // Add new row from library
        state.journal.rows.splice(insertIdx, 0, {
          type: "image",
          images: [draggedImage]
        });
        state.journal.library = state.journal.library.filter(i => i.id !== draggedImage.id);
      } else if (dragSource === "row") {
        // Move to new row
        const { img, rowIdx: fromRowIdx, imgIdx: fromImgIdx } = draggedImage;
        const fromRow = state.journal.rows[fromRowIdx];

        fromRow.images.splice(fromImgIdx, 1);
        if (fromRow.images.length === 0) {
          state.journal.rows.splice(fromRowIdx, 1);
          if (fromRowIdx < insertIdx) insertIdx--;
        }

        state.journal.rows.splice(insertIdx, 0, {
          type: "image",
          images: [img]
        });
      }
      renderArrangeView();
    } else if (draggedVideo) {
      if (dragSource === "library") {
        state.journal.rows.splice(insertIdx, 0, draggedVideo);
        state.journal.videoLibrary = state.journal.videoLibrary.filter(v => v !== draggedVideo);
      } else if (dragSource === "row") {
        // Move video row
        const fromIdx = state.journal.rows.indexOf(draggedVideo);
        if (fromIdx >= 0) {
          state.journal.rows.splice(fromIdx, 1);
          if (fromIdx < insertIdx) insertIdx--;
          state.journal.rows.splice(insertIdx, 0, draggedVideo);
        }
      }
      renderArrangeView();
    }
  });

  return zone;
}

/* ----- Create Video Block -------------------------------------------------- */
function createVideoBlock(row, rowIdx) {
  const block = document.createElement("div");
  block.className = "video-block";
  block.draggable = true;

  const { embed } = row;
  let embedHTML = "";
  if (embed.provider === "youtube") {
    embedHTML = `<iframe src="https://www.youtube.com/embed/${embed.id}" allowfullscreen></iframe>`;
  } else if (embed.provider === "vimeo") {
    embedHTML = `<iframe src="https://player.vimeo.com/video/${embed.id}" allowfullscreen></iframe>`;
  }

  block.innerHTML = embedHTML + `<button class="delete-btn" title="Delete">×</button>`;

  // Delete
  block.querySelector(".delete-btn").onclick = (e) => {
    e.stopPropagation();
    state.journal.rows.splice(rowIdx, 1);
    state.journal.videoLibrary.push(row);
    renderArrangeView();
  };

  // Drag
  block.addEventListener("dragstart", () => {
    draggedVideo = row;
    dragSource = "row";
    block.classList.add("dragging");
  });

  block.addEventListener("dragend", () => {
    block.classList.remove("dragging");
    draggedVideo = null;
    dragSource = null;
    document.querySelectorAll(".drop-zone.active").forEach(el => el.classList.remove("active"));
  });

  return block;
}

/* ----- Create Text Block --------------------------------------------------- */
function createTextBlock(row, rowIdx) {
  const block = document.createElement("div");
  block.className = "text-block";

  const editable = document.createElement("div");
  editable.className = "editable-text";
  editable.contentEditable = true;
  editable.textContent = row.text;

  editable.addEventListener("blur", () => {
    row.text = editable.textContent;
  });

  block.appendChild(editable);

  const delBtn = document.createElement("button");
  delBtn.className = "delete-btn";
  delBtn.textContent = "×";
  delBtn.title = "Delete";
  delBtn.onclick = (e) => {
    e.stopPropagation();
    state.journal.rows.splice(rowIdx, 1);
    renderArrangeView();
  };

  block.appendChild(delBtn);
  return block;
}

function init() {
  // dates default to today
  $("#j-date").value = todayISO();
  $("#f-date").value = todayISO();

  // slug auto-fill (until edited)
  $("#j-title").addEventListener("input", (e) => { if (!state.journal.slugTouched) $("#j-slug").value = slugify(e.target.value); syncArrangeTitle(); refreshPublishEnabled(); });

  // Typing the title in Step 2 writes straight through to the real field.
  $("#arrange-title-input").addEventListener("input", (e) => {
    const src = $("#j-title");
    src.value = e.target.value;
    if (!state.journal.slugTouched) $("#j-slug").value = slugify(e.target.value);
    refreshPublishEnabled();
  });
  $("#j-slug").addEventListener("input", () => (state.journal.slugTouched = true));
  $("#f-title").addEventListener("input", (e) => { if (!state.film.slugTouched) $("#f-slug").value = slugify(e.target.value); refreshPublishEnabled(); });
  $("#f-slug").addEventListener("input", () => (state.film.slugTouched = true));
  ["#f-embed", "#f-title"].forEach((s) => $(s).addEventListener("input", refreshPublishEnabled));

  // embed status (film)
  $("#f-embed").addEventListener("input", (e) => {
    const r = parseEmbed(e.target.value);
    const st = $("#f-embed-status");
    st.textContent = e.target.value ? (r ? `✓ ${r.provider} · ${r.id}` : "Couldn't read that link") : "";
    st.className = "field-status " + (r ? "ok" : e.target.value ? "err" : "");
  });

  // intro auto-grows like a document subtitle
  const intro = $("#j-intro");
  const grow = () => { intro.style.height = "auto"; intro.style.height = intro.scrollHeight + "px"; };
  intro.addEventListener("input", grow); grow();

  // "Details ⋯" drawer
  $("#j-more").addEventListener("click", () => {
    const open = $("#j-drawer").classList.toggle("is-hidden");
    $("#j-more").setAttribute("aria-expanded", String(!open));
  });

  // mode tabs
  $$(".mode-tab").forEach((t) => (t.onclick = () => setMode(t.dataset.mode)));

  // the canvas + a page-level safety net so dropping photos anywhere just works
  renderCanvas();
  attachFileDrop($("#canvas"), (fs) => {
    const imgs = fs.filter((f) => f.type.startsWith("image/"));
    const vids = fs.filter((f) => f.type.startsWith("video/"));
    if (imgs.length) addPhotosBulk(imgs);
    vids.forEach((v) => insertBlockAt(state.journal.blocks.length, "video", [v]));
  });

  // cover / poster / video / stills dropzones
  wireDropzone("#j-cover-drop", { accept: "image/*" }, (fs) => { state.journal.coverFile = fs[0]; showPreview("#j-cover-preview", fs[0]); refreshPublishEnabled(); });
  wireDropzone("#f-poster-drop", { accept: "image/*" }, (fs) => { state.film.posterFile = fs[0]; showPreview("#f-poster-preview", fs[0]); refreshPublishEnabled(); });
  wireDropzone("#f-video-drop", { accept: "video/*" }, (fs) => { state.film.videoFile = fs[0]; $("#f-video-preview").innerHTML = `<p class="small-note">${escHtml(fs[0].name)}</p>`; refreshPublishEnabled(); });
  filmStillsRepaint = mountPhotoStrip($("#f-stills-preview"), state.film.stills, () => {});
  wireDropzone("#f-stills-drop", { accept: "image/*", multiple: true }, (fs) => {
    state.film.stills.push(...fs);
    filmStillsRepaint();
  });

  // film video source toggle
  $$("[data-vsrc]").forEach((b) => (b.onclick = () => {
    state.film.vsrc = b.dataset.vsrc;
    $$("[data-vsrc]").forEach((x) => x.classList.toggle("is-active", x === b));
    $("#f-embed-wrap").classList.toggle("is-hidden", b.dataset.vsrc !== "embed");
    $("#f-file-wrap").classList.toggle("is-hidden", b.dataset.vsrc !== "file");
    refreshPublishEnabled();
  }));

  // publish / reset / done
  $("#publish-btn").onclick = publish;
  $("#reset-btn").onclick = () => location.reload();
  $("#done-another").onclick = () => location.reload();

  // Step 2 navigation
  $("#continue-to-arrange").onclick = () => goToStep(2);
  $("#back-to-upload").onclick = () => goToStep(1);

  // GitHub connect modal (online mode)
  $("#gh-save").onclick = saveGhToken;
  $("#gh-cancel").onclick = closeGhModal;
  $("#gh-token-input").addEventListener("keydown", (e) => { if (e.key === "Enter") saveGhToken(); });

  setMode("journal");
  checkSaveServer();
  checkInbox();
  refreshPublishEnabled();

  // Keep the canvas filling the screen as the window (or what's above it) changes.
  window.addEventListener("resize", sizeArrangeView);
}

init();

/* expose a few helpers for self-testing in the preview console */
window.__studio = { slugify, parseEmbed, imageBlocksFor, buildJournal, buildFilm, state, addPhotosBulk, insertBlockAt, renderCanvas, reorderBlocks, loadSample };
