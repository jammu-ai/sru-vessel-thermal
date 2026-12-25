/**
 * Cloudflare Worker: SurfTempMapp configuration library
 * Repository: jammu-ai/SurfTempMapp-configs (private)
 *
 * The vessel and piping apps list, open and save configurations through this worker.
 * The team only needs the team password; the worker holds the GitHub token.
 *
 * Free tier: 100,000 requests/day.
 * Secrets (never in this file or the repo):
 *   GITHUB_TOKEN   fine-grained PAT, only jammu-ai/SurfTempMapp-configs, Contents: read & write
 *   TEAM_PASSWORD  shared by the team, sent by the apps as the X-Team-Key header
 *
 * Endpoints (all JSON):
 *   GET  /health                 no password; {ok, github} — is the token set and working
 *   GET  /ping                   checks the password
 *   GET  /list                   {entries:[...]} from index.json
 *   GET  /file?path=…[&ref=sha]  {path, text, sha}
 *   PUT  /file                   {path, text, sha|null, savedBy, meta} → {path, sha, entry}
 *                                409 {error, lastBy, lastAt} when the file changed since it was opened
 *   GET  /history?path=…         {versions:[{sha, date, message, savedBy}]}
 */

const OWNER = "jammu-ai";
const REPO = "SurfTempMapp-configs";
const BRANCH = "main";
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;

const CORS = {
  // Auth is the X-Team-Key header (no cookies), so any origin may call: the hub page,
  // the launcher's srcdoc frame and a locally opened app file (origin "null") all work.
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Team-Key",
  "Access-Control-Max-Age": "86400",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...CORS } });

// configs/<Client>/<Site>/<Asset>/<name>.json — plain names only, no "..", no leading dots
const SEG = /^[A-Za-z0-9 _.()&+,-]{1,80}$/;
function validPath(p) {
  if (typeof p !== "string" || !p.startsWith("configs/") || !p.endsWith(".json")) return false;
  const segs = p.split("/");
  return segs.length >= 3 && segs.length <= 6 && segs.every(s => SEG.test(s) && !s.startsWith("."));
}

const encPath = p => p.split("/").map(encodeURIComponent).join("/");

// UTF-8 safe base64 (GitHub contents API)
function b64encode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64decode(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

// constant-time string compare for the password
function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function gh(env) {
  const headers = {
    "User-Agent": "SurfTempMapp-Library",
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  return {
    async getFile(path, ref) {
      const r = await fetch(`${API}/contents/${encPath(path)}?ref=${encodeURIComponent(ref || BRANCH)}`, { headers });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`GitHub ${r.status} reading ${path}`);
      const d = await r.json();
      if (d.type !== "file") throw new Error(`${path} is not a file`);
      // files over 1 MB come back without inline content — fetch them raw
      if (!d.content && d.download_url) {
        const raw = await fetch(`${API}/contents/${encPath(path)}?ref=${encodeURIComponent(ref || BRANCH)}`, { headers: { ...headers, Accept: "application/vnd.github.raw" } });
        return { text: await raw.text(), sha: d.sha };
      }
      return { text: b64decode(d.content), sha: d.sha };
    },
    // returns {sha} or {conflict:true}
    async putFile(path, text, sha, message) {
      const body = { message, content: b64encode(text), branch: BRANCH };
      if (sha) body.sha = sha;
      const r = await fetch(`${API}/contents/${encPath(path)}`, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.status === 409 || r.status === 422) return { conflict: true, status: r.status };
      if (!r.ok) throw new Error(`GitHub ${r.status} writing ${path}`);
      const d = await r.json();
      return { sha: d.content.sha };
    },
    async history(path) {
      const r = await fetch(`${API}/commits?sha=${BRANCH}&path=${encodeURIComponent(path)}&per_page=30`, { headers });
      if (!r.ok) throw new Error(`GitHub ${r.status} reading history`);
      return r.json();
    },
    async repoOk() {
      const r = await fetch(API, { headers });
      return r.ok;
    },
  };
}

const savedByFrom = msg => { const m = /— (.+)$/m.exec(String(msg || "").split("\n")[0]); return m ? m[1] : ""; };
const clip = (s, n) => String(s == null ? "" : s).slice(0, n);

async function readIndex(G) {
  const f = await G.getFile("index.json");
  if (!f) return { index: { version: 1, entries: [] }, sha: null };
  let index;
  try { index = JSON.parse(f.text); } catch { index = { version: 1, entries: [] }; }
  if (!Array.isArray(index.entries)) index.entries = [];
  return { index, sha: f.sha };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(request.url);
    const route = url.pathname.replace(/\/+$/, "") || "/";

    if (!env.GITHUB_TOKEN || !env.TEAM_PASSWORD) {
      return json({ error: "The library is not set up yet: GITHUB_TOKEN and TEAM_PASSWORD secrets are needed on the worker." }, 500);
    }
    const G = gh(env);

    try {
      if (route === "/health") return json({ ok: true, github: (await G.repoOk()) ? "ok" : "token cannot read the repo" });

      if (!sameSecret(request.headers.get("X-Team-Key"), env.TEAM_PASSWORD)) {
        return json({ error: "Wrong team password." }, 401);
      }

      if (route === "/ping" && request.method === "GET") return json({ ok: true });

      if (route === "/list" && request.method === "GET") {
        const { index } = await readIndex(G);
        return json({ entries: index.entries });
      }

      if (route === "/file" && request.method === "GET") {
        const path = url.searchParams.get("path");
        if (!validPath(path)) return json({ error: "Invalid path." }, 400);
        const f = await G.getFile(path, url.searchParams.get("ref") || undefined);
        if (!f) return json({ error: "Not found." }, 404);
        return json({ path, text: f.text, sha: f.sha });
      }

      if (route === "/file" && request.method === "PUT") {
        const b = await request.json().catch(() => null);
        if (!b || !validPath(b.path) || typeof b.text !== "string") return json({ error: "Invalid request." }, 400);
        if (b.text.length > 5_000_000) return json({ error: "File too large (5 MB max)." }, 413);
        try { JSON.parse(b.text); } catch { return json({ error: "Not valid JSON." }, 400); }
        const savedBy = clip(b.savedBy || "unknown", 60).replace(/[\r\n]/g, " ");
        const meta = b.meta || {};
        const title = clip(meta.title || b.path.split("/").pop().replace(/\.json$/, ""), 120).replace(/[\r\n]/g, " ");

        // write the file; a stale sha (someone saved in between) is a conflict, never an overwrite
        const res = await G.putFile(b.path, b.text, b.sha || null, `Save ${title} — ${savedBy}`);
        if (res.conflict) {
          const { index } = await readIndex(G);
          const cur = index.entries.find(e => e.path === b.path) || {};
          return json({ error: b.sha ? "This configuration was changed by someone else after you opened it." : "A configuration with this name already exists.", lastBy: cur.savedBy || "", lastAt: cur.savedAt || "" }, 409);
        }

        // update index.json (retry if another save updated it at the same moment)
        const entry = {
          path: b.path, title,
          client: clip(meta.client, 80), site: clip(meta.site, 80), asset: clip(meta.asset, 80),
          kind: meta.kind === "piping" ? "piping" : "vessel",
          appVersion: clip(meta.appVersion, 30), savedBy, savedAt: new Date().toISOString(),
        };
        for (let attempt = 0; attempt < 4; attempt++) {
          const { index, sha } = await readIndex(G);
          index.entries = index.entries.filter(e => e.path !== b.path).concat(entry)
            .sort((x, y) => (x.client + x.site + x.asset + x.title).localeCompare(y.client + y.site + y.asset + y.title));
          const r = await G.putFile("index.json", JSON.stringify(index, null, 2) + "\n", sha, `Index ${title} — ${savedBy}`);
          if (!r.conflict) break;
        }
        return json({ path: b.path, sha: res.sha, entry });
      }

      if (route === "/history" && request.method === "GET") {
        const path = url.searchParams.get("path");
        if (!validPath(path)) return json({ error: "Invalid path." }, 400);
        const commits = await G.history(path);
        return json({ versions: commits.map(c => ({ sha: c.sha, date: c.commit.author.date, message: c.commit.message.split("\n")[0], savedBy: savedByFrom(c.commit.message) })) });
      }

      return json({ error: "Not found." }, 404);
    } catch (err) {
      return json({ error: err.message || String(err) }, 502);
    }
  },
};
