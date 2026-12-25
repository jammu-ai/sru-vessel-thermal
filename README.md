# Surface Temperature Mapping Configurator

A browser-based configurator for **multi-point outer-skin temperature monitoring** on piping and vessels. Use it to draw the line or vessel, lay out measurement grids, simulate or review thermal maps, and produce proposal-ready drawings and a monitoring-dashboard mockup.

**Open it online:** https://xyma-tools.pages.dev/su-te-ma/ (on the XYMA Tools hub, https://xyma-tools.pages.dev). The page always loads the latest `piping-configurator.html` from this repository's `master` branch.

Current version: **v4.x** (see [CHANGELOG.md](CHANGELOG.md)). The engineering details are in [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md).

---

## What it does

### Drawing
- **Piping isometric** (North up-right) with run dimensions, elevations, a north arrow and a custom title block. Export it as PNG or SVG.
- **Runs:**
  - Draw them with the mouse (snaps to the iso axes and to a preset or custom step, and you can type an exact length and press Enter), or use the direction pad and a length box.
  - Branching from a node creates a tee; elbows and tees are detected automatically.
- **Pipe sizes:** NPS ½"–100" or a custom OD up to 10 m, set per run or inherited from upstream. **Automatic reducers** appear where the size changes (reducing elbows and tees are annotated).
- **Components:** valves (gate, globe, ball, check, butterfly, control), manual reducers, flange pairs, heat exchangers, pumps and instruments, with iso symbols and 3D models.

### Zones and grids
- **Measurement zones** cover one or several runs, over a clock arc (e.g. 10 → 2 o'clock) or the full 360°.
- Each zone has its own pitches along and around the pipe. Grids follow each run's size and continue over the 90° elbows.
- **Clock convention:** looking downstream, 12 o'clock is the top on horizontal runs and North on vertical runs.
- Grid Data tables show cell counts, covered length and the actual curved area per zone and run.

### Dish ends and vessels
- **Dish ends** (ellipsoidal, torispherical, hemispherical, flat) close open run ends and can carry square-tile head grids.
- **A vessel** is one run at the shell diameter with a dish end at each end.
- **Files from the earlier vessel app import directly** (every v3 version). The vessel becomes a run with front and rear heads, and its zones, head grids, thermal data (clock positions preserved) and spec fields come across.

### Thermal and views
- **Use case:** hot-spot or cold-spot detection. Simulated scans use custom, furnace, cryogenic, gradient or uniform profiles.
- **Colour scale:** auto, or fixed so drawings stay comparable between scans. Flagged cells are the top or bottom 20 % of the scale.
- **3D view:** perspective or true-isometric camera, thermal map on the pipe and head surfaces, hover readout. The drawing sheet carries a zone-details table and the title block.
- **Heatmaps** per zone section and per dish end.

### Monitoring dashboard (mockup)
- **Overview:** status banner, KPIs, per-zone bars against the Warning / Alarm limits, trend chart, top 10 points and an event log.
- **3D locator:** alarm and warning pins with temperature tags. Clicking a point opens its **6-month history**: a gradual drift, the limit-crossing dates, the trend and a projected alarm date.
- **🎲 Mockup data generator:** random spots that develop gradually over months, saved with the configuration.

---

## Working with files

| Action | Where | What it does |
|:--|:--|:--|
| **⬆ Export / ⬇ Import** | Sidebar, under Unit system | Save to or load from a `.json` file. Import accepts configurator files from every version and vessel-app files. |
| **💾 Save** (+ Auto-save) | Top bar | Writes to the linked file; the first save asks where. Works when the page is opened directly in **Chrome or Edge**; other browsers download a copy. |
| **📚 Library** | Top bar | Shared team library (below) |

Configuration files use `schema: "piping-1"`. New fields are optional, so older files always load.

## Team library

Shared configurations live in the private repo `jammu-ai/SurfTempMapp-configs`. The app reaches it through the Cloudflare Worker `surftempmapp-configs` (source in [`worker/`](worker/)). Nobody needs a GitHub account.

1. **📚 Library** → enter the **team password** and **your name** (once per browser).
2. **Open** any configuration. The list is grouped by client › site and searchable. Vessel files open converted to the configurator.
3. **Save** under Client / Site / Asset / Name.
   - Saving with the same details updates the configuration; changed details create a new one.
   - Every save is kept: **Versions** lists the history, and any older version can be opened and saved back as the latest.
4. **Conflicts:** if someone else saved the same configuration after you opened it, your save is refused with who saved it and when. Choose **Save as a copy** or **Open their version**. Nothing is overwritten.

## Tech stack

- Single self-contained HTML file per app; no build step.
- React 18 (via `React.createElement`, no JSX), Three.js r128 and Babel standalone, all from CDN. An internet connection is needed for these libraries.
- Inline styles. Internal state in SI units, converted only for display (SI, MKS, CGS, Imperial, Workshop mm).

## Repository

| File | Purpose |
|:--|:--|
| `piping-configurator.html` | **The configurator** (v4.x) |
| `Surface temperature mapping configurator.html` | Launcher used by the hub: loads the latest configurator from `master` |
| `worker/` | Cloudflare Worker for the team library |
| `vessel-multi-zone V3.html` | Legacy vessel app (v3.18.x, support only) |
| `Vessel thermal mapping configurator.html` | Legacy launcher for the vessel app |
| `CHANGELOG.md` · `TECHNICAL_SPEC.md` · `CLAUDE.md` | History, engineering spec, project rules |

## Versioning

- **v4.x:** the Surface Temperature Mapping Configurator. v4.0.0 was the major release that introduced it.
- **v3.18.x:** the legacy vessel app. It gets patch-level support fixes only.

---

## Legacy: Vessel Thermal Mapping Dashboard (v3.18.x)

The original app maps a single horizontal vessel: a 3D model with heads, saddles and nozzles, multi-zone grids set with a clock dial, a thermal simulator, a 2D surface rollout, heatmaps, grid tables, a spec tab and a drawing sheet.

It is **no longer on the hub** and gets support fixes only. On opening, it shows a notice pointing to the configurator. Its exports import into the configurator unchanged. To use it, open `vessel-multi-zone V3.html` directly in a browser. Its history is in [CHANGELOG.md](CHANGELOG.md) (v3.x entries).
