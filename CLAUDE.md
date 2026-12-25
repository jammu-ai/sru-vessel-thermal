# CLAUDE.md — Project Instructions for Claude Code

This file is automatically read by Claude Code at the start of every session.
Follow these rules for all work on this project.

---

## Version Control — MANDATORY

**Every code change to `vessel-multi-zone V3.html` MUST include a version bump and a CHANGELOG entry. No exceptions.**

### Version numbering (`MAJOR.MINOR.PATCH`)

| Digit | When to increment | Examples |
|:------|:------------------|:---------|
| PATCH (Z) | Bug fix, style tweak, label change, no new controls | iframe fix, color correction |
| MINOR (Y) | New feature, new panel/tab, new mode, new component | unit system, logo, spec tab |
| MAJOR (X) | Architecture rework, breaking state change, file rename | rewrite of build system |

### Two places to update — always both, never just one

1. **`vessel-multi-zone V3.html`** — two locations:
   - `<title>` tag: `<title>Vessel Thermal Mapping Dashboard vX.Y.Z</title>`
   - Script constant: `const APP_VERSION="X.Y.Z";`

2. **`CHANGELOG.md`** — prepend a new entry at the top (below the `---` separator after the header):
   ```markdown
   ## [vX.Y.Z] — YYYY-MM-DD
   ### Added / Changed / Fixed
   - Description of what changed and why
   ```

### Piping app shares the same version line
`piping-configurator.html` continues the vessel app's numbering (vessel v3.18.0 → piping v4.0.0, a major update). For a change to the piping file, bump the next version in **its** `<title>` (`Piping Thermal Mapping vX.Y.Z`) and `const PIPING_VERSION="X.Y.Z";`, and add a CHANGELOG entry saying it is the piping app. Always take the next number after the latest version used by either app.

### Commit message must reference the version
Include the version in the git commit subject or body, e.g.:
```
feat: add thermal export button (v3.5.0)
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
- **Published at `https://xyma-tools.pages.dev/Su-Te-Ma/`** (the old `/sru/` address redirects there): the XYMA Tools hub (repo `jammu-ai/xyma-tools`) has a "Surface Temperature Mapping" card. Its `Su-Te-Ma/index.html` is a copy of `Surface temperature mapping configurator.html` plus a "← All tools" link. The card's version badge is read from the `<title>` of the raw `piping-configurator.html` on master.
  - A push to `master` reaches the hosted page and the badge with **no redeploy**. Keep the `<title>` format `… vX.Y.Z` so the badge keeps working.
  - Only when the **launcher file itself** changes: re-copy it to `xyma-tools/Su-Te-Ma/index.html` (keep the "← All tools" link) and redeploy the hub (see that repo's README).

---

## Checklist before every commit

- [ ] `APP_VERSION` updated in `vessel-multi-zone V3.html`
- [ ] `<title>` tag updated in `vessel-multi-zone V3.html`
- [ ] New entry added at top of `CHANGELOG.md`
- [ ] Commit message references the new version
- [ ] `git push` completed
