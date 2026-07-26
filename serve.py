#!/usr/bin/env python3
"""
Visual Journal — local dev + save server.

Serves the site AND accepts the Studio's "Publish" so entries save straight to
disk. No folder picker, no browser-specific APIs — works everywhere.

    python3 serve.py            # http://localhost:4321
    python3 serve.py 8080       # custom port

POST /api/publish  { collection, entry, files:[{path, data(base64)}] }
  -> writes files into the project, prepends entry to content.json
GET  /api/health   -> { ok: true }   (Studio uses this to confirm it's running)
"""
import base64
import json
import os
import re
import shutil
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
CONTENT = os.path.join(ROOT, "content.json")

# Lightroom inbox: export your picks here (one saved preset in Lightroom) and
# the Studio offers them as a ready-to-arrange draft. Gitignored — never deployed.
INBOX = os.path.join(ROOT, "inbox")
INBOX_EXTS = (".jpg", ".jpeg", ".png", ".webp")

# Publishing files them here as "<n>.<Post title>/" with their original names,
# so the full-size exports are kept even though the site only uses some of them.
# Gitignored: these are personal backups, not website assets.
ARCHIVE = os.path.join(ROOT, "post contents")


def safe_join(rel):
    """Resolve a project-relative path, refusing anything that escapes ROOT."""
    dest = os.path.normpath(os.path.join(ROOT, rel.lstrip("/")))
    if not dest.startswith(ROOT + os.sep):
        raise ValueError("path outside project: %r" % rel)
    return dest


class Handler(SimpleHTTPRequestHandler):
    # HTTP/1.1 keep-alive: the browser reuses a few connections for all the
    # images on a page instead of opening (and racing) one per image.
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):  # quieter console
        if "/api/" in (self.path or ""):
            super().log_message(fmt, *args)

    def end_headers(self):
        # Never cache code/content during local dev (avoids stale app.js/CSS/JSON
        # after edits). Images/videos still cache normally → page stays fast.
        p = (self.path or "").split("?", 1)[0]
        if not p.startswith("/api/") and (p in ("/", "") or p.endswith(("/", ".html", ".js", ".css", ".json"))):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def copyfile(self, source, outputfile):
        # A browser that scrolls past / cancels a lazy image drops the socket;
        # don't let that spew tracebacks or kill the worker thread.
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        route = self.path.rstrip("/").split("?", 1)[0]
        if route == "/api/health":
            return self._json(200, {"ok": True})
        if route == "/api/inbox":
            return self._handle_inbox_list()
        return super().do_GET()

    def do_POST(self):
        route = self.path.rstrip("/")
        if route == "/api/publish":
            return self._handle_publish()
        if route == "/api/delete":
            return self._handle_delete()
        if route == "/api/inbox/consume":
            return self._handle_inbox_consume()
        return self._json(404, {"error": "not found"})

    # ----- Lightroom inbox ---------------------------------------------------
    def _handle_inbox_list(self):
        try:
            os.makedirs(INBOX, exist_ok=True)
            files = []
            for fn in sorted(os.listdir(INBOX)):
                full = os.path.join(INBOX, fn)
                if os.path.isfile(full) and fn.lower().endswith(INBOX_EXTS) and not fn.startswith("."):
                    files.append({"name": fn, "size": os.path.getsize(full)})
            return self._json(200, {"files": files})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"error": str(e)})

    def _handle_inbox_consume(self):
        """Clear inbox files once a post has used them.

        With a `title` (publishing) the originals are filed into the archive so
        they can be recovered later. Without one (Discard) they're deleted.
        """
        try:
            body = self._body()
            names = [n for n in body.get("names", []) if os.path.basename(n) == n]
            title = (body.get("title") or "").strip()
            dest = None  # created lazily, so nothing to move leaves no empty folder

            moved = removed = 0
            for name in names:
                full = os.path.join(INBOX, name)
                if not os.path.isfile(full):
                    continue
                if title:
                    if dest is None:
                        dest = self._archive_dir(title)
                    target = os.path.join(dest, name)
                    stem, ext = os.path.splitext(name)
                    i = 2
                    while os.path.exists(target):  # never overwrite a backup
                        target = os.path.join(dest, "%s-%d%s" % (stem, i, ext))
                        i += 1
                    shutil.move(full, target)
                    moved += 1
                else:
                    os.remove(full)
                    removed += 1
            return self._json(200, {"ok": True, "moved": moved, "removed": removed,
                                    "archive": os.path.basename(dest) if dest else None})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"error": str(e)})

    @staticmethod
    def _archive_dir(title):
        """Next numbered folder for a post, matching the existing '1.Title' style."""
        os.makedirs(ARCHIVE, exist_ok=True)
        highest = 0
        for entry in os.listdir(ARCHIVE):
            if os.path.isdir(os.path.join(ARCHIVE, entry)):
                head = entry.split(".", 1)[0]
                if head.isdigit():
                    highest = max(highest, int(head))
        safe = re.sub(r'[\\/:*?"<>|]', "-", title).strip() or "Untitled"
        path = os.path.join(ARCHIVE, "%d.%s" % (highest + 1, safe))
        os.makedirs(path, exist_ok=True)
        return path

    def _body(self):
        length = int(self.headers.get("Content-Length", 0))
        return json.loads(self.rfile.read(length) or b"{}")

    def _load_store(self):
        store = {"journals": [], "films": []}
        if os.path.exists(CONTENT):
            with open(CONTENT, "r", encoding="utf-8") as fh:
                store = json.load(fh)
        store.setdefault("journals", [])
        store.setdefault("films", [])
        return store

    def _save_store(self, store):
        with open(CONTENT, "w", encoding="utf-8") as fh:
            json.dump(store, fh, indent=2, ensure_ascii=False)
            fh.write("\n")

    def _handle_publish(self):
        try:
            payload = self._body()
            collection = payload["collection"]
            entry = payload["entry"]
            files = payload.get("files", [])
            if collection not in ("journals", "films"):
                raise ValueError("collection must be journals or films")
            # write any uploaded media
            for f in files:
                dest = safe_join(f["path"])
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with open(dest, "wb") as fh:
                    fh.write(base64.b64decode(f["data"]))
            # update content.json (replace same slug, newest first)
            store = self._load_store()
            slug = entry.get("slug")
            store[collection] = [x for x in store[collection] if x.get("slug") != slug]
            store[collection].insert(0, entry)
            self._save_store(store)
            # when editing, remove any of this post's media files no longer referenced
            if payload.get("prune"):
                self._prune(slug, self._referenced_paths(entry))
            return self._json(200, {"ok": True, "slug": slug, "wrote": len(files)})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"error": str(e)})

    @staticmethod
    def _referenced_paths(entry):
        """Every local media path an entry points at (relative, no leading slash)."""
        paths = set()

        def add(p):
            if isinstance(p, str) and p and not p.startswith("http"):
                paths.add(p.lstrip("/"))

        add(entry.get("cover_image"))
        add(entry.get("poster_image"))
        add(entry.get("video_url"))
        for s in entry.get("stills", []) or []:
            add(s)
        for b in entry.get("media_blocks", []) or []:
            add(b.get("src"))
            add(b.get("poster"))
            for im in b.get("images", []) or []:
                add(im.get("src"))
        return paths

    def _prune(self, slug, keep):
        """Delete files under images/<slug> and videos/<slug> not in `keep`."""
        for folder in ("images", "videos"):
            base = safe_join("%s/%s" % (folder, slug))
            if not os.path.isdir(base):
                continue
            for fn in os.listdir(base):
                full = os.path.join(base, fn)
                rel = "%s/%s/%s" % (folder, slug, fn)
                if os.path.isfile(full) and rel not in keep:
                    os.remove(full)

    def _handle_delete(self):
        try:
            payload = self._body()
            collection = payload["collection"]
            slug = payload["slug"]
            if collection not in ("journals", "films"):
                raise ValueError("collection must be journals or films")
            store = self._load_store()
            store[collection] = [x for x in store[collection] if x.get("slug") != slug]
            self._save_store(store)
            # remove the post's media folders too
            for folder in ("images", "videos"):
                d = safe_join("%s/%s" % (folder, slug))
                if os.path.isdir(d):
                    shutil.rmtree(d)
            return self._json(200, {"ok": True, "deleted": slug})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"error": str(e)})


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128   # absorb a burst of image requests without refusing connections


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4321
    os.makedirs(INBOX, exist_ok=True)
    print("Visual Journal running →  http://localhost:%d" % port)
    print("  Site:    http://localhost:%d/index.html" % port)
    print("  Studio:  http://localhost:%d/studio.html" % port)
    print("  Lightroom inbox: %s" % INBOX)
    print("Publishing from the Studio will save straight into this folder. Ctrl+C to stop.")
    Server(("127.0.0.1", port), Handler).serve_forever()
