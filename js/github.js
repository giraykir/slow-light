/* =============================================================================
   GitHub publishing for the online Studio.
   Commits media + content.json straight to the repo from the browser (Git Data
   API), in a single commit, using the owner's fine-grained token. Netlify then
   auto-deploys. No server, no payload limits.
   ========================================================================== */

export const ghConfig = {
  owner: "giraykir",
  repo: "slow-light",
  branch: "main",
};

const TOKEN_KEY = "vj-gh-token";
export const ghToken = {
  get: () => localStorage.getItem(TOKEN_KEY) || "",
  set: (t) => localStorage.setItem(TOKEN_KEY, (t || "").trim()),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  has: () => Boolean(localStorage.getItem(TOKEN_KEY)),
};

function api(path, opts = {}) {
  return fetch(`https://api.github.com${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${ghToken.get()}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(opts.headers || {}),
    },
  });
}
async function apiJSON(path, opts) {
  const res = await api(path, opts);
  if (!res.ok) {
    let msg = "GitHub error " + res.status;
    try { const j = await res.json(); if (j.message) msg = j.message; } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}

/* Check the token works and can see the repo. */
export async function ghVerify() {
  const r = await apiJSON(`/repos/${ghConfig.owner}/${ghConfig.repo}`);
  return { name: r.full_name, private: r.private };
}

async function fetchContent() {
  try {
    const j = await apiJSON(`/repos/${ghConfig.owner}/${ghConfig.repo}/contents/content.json?ref=${ghConfig.branch}`);
    const text = decodeURIComponent(escape(atob((j.content || "").replace(/\n/g, ""))));
    const data = JSON.parse(text);
    return { journals: data.journals || [], films: data.films || [] };
  } catch (_) {
    return { journals: [], films: [] };
  }
}

async function fetchAllPaths(treeSha) {
  const t = await apiJSON(`/repos/${ghConfig.owner}/${ghConfig.repo}/git/trees/${treeSha}?recursive=1`);
  return (t.tree || []).filter((e) => e.type === "blob").map((e) => e.path);
}

function referencedPaths(entry) {
  const out = new Set();
  const add = (p) => { if (typeof p === "string" && p && !p.startsWith("http")) out.add(p.replace(/^\//, "")); };
  add(entry.cover_image); add(entry.poster_image); add(entry.video_url);
  (entry.stills || []).forEach(add);
  (entry.media_blocks || []).forEach((b) => { add(b.src); add(b.poster); (b.images || []).forEach((im) => add(im.src)); });
  return out;
}

/* Single entry point: publish / edit / delete in one commit.
   { collection, entry, files:[{path,data(base64)}], prune, deleteSlug, message } */
export async function ghCommit({ collection, entry, files = [], prune = false, deleteSlug = null, message }) {
  if (!ghToken.has()) throw new Error("Not connected — add your GitHub token first.");
  const { owner, repo, branch } = ghConfig;
  const slug = deleteSlug || entry.slug;

  // current head + tree
  const ref = await apiJSON(`/repos/${owner}/${repo}/git/ref/heads/${branch}`);
  const headSha = ref.object.sha;
  const headCommit = await apiJSON(`/repos/${owner}/${repo}/git/commits/${headSha}`);
  const baseTree = headCommit.tree.sha;

  // content.json upsert / delete
  const data = await fetchContent();
  data[collection] = (data[collection] || []).filter((x) => x.slug !== slug);
  if (!deleteSlug) data[collection].unshift(entry);
  const contentText = JSON.stringify(data, null, 2) + "\n";

  // tree: new media blobs + content.json + removals
  const tree = [];
  for (const f of files) {
    const blob = await apiJSON(`/repos/${owner}/${repo}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: f.data, encoding: "base64" }),
    });
    tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  tree.push({ path: "content.json", mode: "100644", type: "blob", content: contentText });

  if (deleteSlug || prune) {
    const all = await fetchAllPaths(baseTree);
    const inSlug = (p) => p.startsWith(`images/${slug}/`) || p.startsWith(`videos/${slug}/`);
    const keep = deleteSlug ? new Set() : referencedPaths(entry);
    all.filter((p) => inSlug(p) && !keep.has(p)).forEach((p) => tree.push({ path: p, mode: "100644", type: "blob", sha: null }));
  }

  const newTree = await apiJSON(`/repos/${owner}/${repo}/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: baseTree, tree }),
  });
  const commit = await apiJSON(`/repos/${owner}/${repo}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message: message || `Studio: update ${slug}`, tree: newTree.sha, parents: [headSha] }),
  });
  await apiJSON(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });
  return { ok: true, commit: commit.sha };
}
