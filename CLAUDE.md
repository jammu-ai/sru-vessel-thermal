# CLAUDE.md — Project Instructions for Claude Code

This file is automatically read by Claude Code at the start of every session.
Follow these rules for all work on this project.

---

## Version Control — MANDATORY

**Every code change to an app file MUST include a version bump in that file and a CHANGELOG entry. No exceptions.**

### Two apps, two version series

| Series | App | File | Rule |
|:--|:--|:--|:--|
| **v4.x** | Surface Temperature Mapping Configurator (the product) | `piping-configurator.html` | Normal SemVer (table below) |
| **v3.x** | Vessel Thermal Mapping Dashboard (legacy, support only) | `vessel-multi-zone V3.html` | **Patch only** on the 3.18.x line (3.18.1, 3.18.2 …). Never a 4.x number |

A change bumps **only** the file it touches; the two series are independent.

### Version numbering (`MAJOR.MINOR.PATCH`)

| Digit | When to increment | Examples |
|:------|:------------------|:---------|
| PATCH (Z) | Bug fix, style tweak, label change, no new controls | iframe fix, color correction |
| MINOR (Y) | New feature, new panel/tab, new mode, new component | unit system, logo, spec tab |
| MAJOR (X) | Architecture rework, breaking state change, file rename, new product | v4.0.0 configurator |

### Places to update — always all of them

1. **The app file you changed** — two locations:
   - Configurator: `<title>Surface Temperature Mapping Configurator vX.Y.Z</title>` and `const PIPING_VERSION="X.Y.Z";`
     (the hub's version badge and the launcher read these — keep the `vX.Y.Z` format)
   - Vessel app: `<title>Vessel Thermal Mapping Dashboard v3.18.Z</title>` and `const APP_VERSION="3.18.Z";`

2. **`CHANGELOG.md`** — prepend a new entry at the top (below the `---` separator after the header), naming the app:
   ```markdown
   ## [vX.Y.Z] — YYYY-MM-DD — Configurator   (or: — Vessel app (legacy))
   ### Added / Changed / Fixed
   - Description of what changed and why
   ```

### Commit message must reference the version
Include the version in the git commit subject or body, e.g.:
```
feat: add thermal export button (v4.1.0)
```

---

## File Map

| File | Purpose |
|:-----|:--------|
| `vessel-multi-zone V3.html` | Main single-file app — React 18 + Three.js r128 + Babel |
| `piping-configurator.html` | Piping app (isometric drawing, dish ends, vessel import) — same stack and version line |
| `Surface temperature mapping configurator.html` | **Launcher used by the hub** — fetches the latest `piping-configurator.html` from GitHub master, shows version badge |
| `Vessel thermal mapping configurator.html` | Legacy launcher for the vessel app (no longer on the hub) |
| `CHANGELOG.md` | Full version history — update with every change |
| `CLAUDE.md` | This file — project instructions for Claude Code |
| `README.md` | Public-facing overview |
| `TECHNICAL_SPEC.md` | Math, coordinate systems, architecture docs |
| `changes.md` | Proposal spec and original feature tracker |
| `worker/` | Cloudflare Worker `surftempmapp-configs` (📚 Library backend) — `wrangler.toml` lists the deploy and secret commands; secrets are never committed |

---

## Code Style

- **No build step** — single `.html` file, all CDN. Never introduce a build tool.
- **React without JSX** — use `e(tag, props, children)` pattern (`const e = React.createElement`). No JSX syntax anywhere.
- **Inline styles only** — no external CSS files, no CSS-in-JS libraries.
- **Internal state in SI** — all lengths stored in metres, temperatures in °C. Unit conversion at display layer only via `makeUnits()`.
- **Targeted edits** — file is large (~1000+ lines). Prefer `Edit` over full rewrites. Read relevant sections before editing.
- **No speculative features** — only implement what the user explicitly asked for.

---

## GitHub

- Repo: `jammu-ai/sru-vessel-thermal` (public)
- Branch: `master`
- After every change: `git add`, `git commit` (with version reference), `git push`
- **The product is the Surface Temperature Mapping Configurator** (`piping-configurator.html`, v4.x). It covers piping, and vessels through dish ends; vessel-app files import into it. The vessel app (`vessel-multi-zone V3.html`, v3.x) is legacy: kept for old links, not on the hub, and changed only for fixes.
- The hub launcher fetches the raw file from: `https://raw.githubusercontent.com/jammu-ai/sru-vessel-thermal/master/piping-configurator.html`
- **Published at `https://xyma-tools.pages.dev/su-te-ma/`**: the XYMA Tools hub (repo `jammu-ai/xyma-tools`) has a "Surface Temperature Mapping" card. Its `su-te-ma/index.html` is a copy of `Surface temperature mapping configurator.html` plus a "← All tools" link. The card's version badge is read from the `<title>` of the raw `piping-configurator.html` on master.
  - A push to `master` reaches the hosted page and the badge with **no redeploy**. Keep the `<title>` format `… vX.Y.Z` so the badge keeps working.
  - Only when the **launcher file itself** changes: re-copy it to `xyma-tools/su-te-ma/index.html` (keep the "← All tools" link) and redeploy the hub (see that repo's README).

---

## Checklist before every commit

- [ ] Version bumped in the app file you changed — configurator: `<title>` + `PIPING_VERSION` (v4.x); vessel app: `<title>` + `APP_VERSION` (3.18.x patch only)
- [ ] New entry added at top of `CHANGELOG.md`
- [ ] Commit message references the new version
- [ ] `git push` completed
