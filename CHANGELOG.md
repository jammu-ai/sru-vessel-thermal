# Changelog — Surface Temperature Mapping

This file covers the two apps in this repository, each with its own version series:

| Series | App | File | Status |
|:--|:--|:--|:--|
| **v4.x** | Surface Temperature Mapping Configurator | `piping-configurator.html` | The product: piping and vessels (dish ends), served at https://xyma-tools.pages.dev/su-te-ma/ |
| **v3.x** | Vessel Thermal Mapping Dashboard | `vessel-multi-zone V3.html` | Legacy, kept for support: patch releases only (3.18.x) |

Format: `[vX.Y.Z] — YYYY-MM-DD — app`
- **X** = major (architecture / breaking rework / new product)
- **Y** = minor (new feature or significant enhancement)
- **Z** = patch (bug fix, small tweak)

A change bumps only the version of the app it touches.

---

## [v3.18.1] — 2026-12-26 — Vessel app (legacy)

### Added
- **Notice card pointing to the new configurator.** On opening, the vessel app shows a card, "New version available — Surface Temperature Mapping Configurator", with a link to https://xyma-tools.pages.dev/su-te-ma/.
  - **Open the new configurator ↗** opens it in a new tab.
  - **Continue with the vessel app** closes the card; ✕ and Esc also close it.
  - "Don't show this again in this browser" is remembered in localStorage.
- Nothing else changed, and the export format is the same.

> Briefly published as v4.0.2 – v4.0.4 under a "shared version line" rule that is now dropped. The vessel app stays on the 3.18.x support line.

## [v4.0.1] — 2026-12-26 — Configurator

### Changed
- **Renamed to Surface Temperature Mapping Configurator.** The title, sidebar header, Help and version badge use the new name. The file name stays `piping-configurator.html`, so links and saved files keep working.
- **Removed the Vessel / Piping switch.** Vessels are modelled in the configurator with dish ends, and vessel-app files import directly.
- **New launcher `Surface temperature mapping configurator.html`.**
  - It loads the latest `piping-configurator.html` from master into the hub page https://xyma-tools.pages.dev/su-te-ma/.
  - It keeps its own browser cache and reads `PIPING_VERSION`.
  - The hub no longer serves the vessel app.

## [v4.0.0] — 2026-12-26 — Configurator (major release: new product)

**Surface Temperature Mapping Configurator** is the successor to the vessel app. Instead of one horizontal vessel, it models any piping layout, and vessels as runs closed by dish ends, with measurement grids, thermal maps, drawings and a monitoring dashboard.

### Highlights
- **Piping isometric drawing:**
  - Runs are drawn by mouse (iso-axis snap, presets or a custom step, typed exact lengths) or with a direction pad.
  - Branches make tees; elbows and tees are detected automatically.
  - The plant iso has North up-right, dimensions, elevations, a north arrow and a custom title block.
- **Pipe sizes:**
  - NPS ½"–100" or a custom OD up to 10 m, set per run or inherited downstream.
  - **Automatic reducers** at size changes (reducing elbows and tees annotated).
- **Components:** valves, manual reducers, flange pairs, heat exchangers, pumps and instruments, with iso symbols and 3D models.
- **Measurement zones:**
  - A zone covers one or several runs, as a clock arc or the full 360°, with its own pitches.
  - Grids continue over the 90° elbows.
  - The area is the actual curved surface.
- **Dish ends** (ellipsoidal, torispherical, hemispherical, flat):
  - They close open run ends, with square-tile head grids (arc or 360°). This is how vessels are modelled.
  - The head geometry and tile layout are identical to the vessel app's.
- **Vessel-app files import directly** (every v3 export):
  - The vessel becomes one run with front and rear heads, its zones, head grids, thermal data (clock positions preserved) and spec fields.
  - Files from v3.6.0 and earlier get the vessel app's default heads.
- **Views:**
  - Isometric drawing; 3D with perspective and true-isometric cameras.
  - A drawing sheet with a zone-details table and the title block.
  - Zone and head heatmaps; Grid Data tables.
  - PNG / SVG export.
- **Thermal:**
  - Hot-spot or cold-spot use case; simulated scans (custom, furnace, cryogenic, gradient, uniform profiles).
  - An auto or fixed colour scale.
- **Monitoring dashboard (mockup):**
  - Status, KPIs, per-zone bars, trend and top 10.
  - A 3D locator with alarm / warning pins and temperature tags.
  - Each point's 6-month history (gradual spot development, projected alarm date).
  - A mockup data generator.
- **Working setup:**
  - Unit systems (SI, MKS, CGS, Imperial, Workshop mm).
  - Line and Title block pop-ups; Export / Import in the sidebar.
  - 💾 Save with auto-save to the linked file.
- **📚 Team library:**
  - Shared configurations in the private repo `jammu-ai/SurfTempMapp-configs` through the Cloudflare Worker `surftempmapp-configs`, with a team password and no accounts.
  - Browse, open, save with history, conflict-safe saves and version restore.

### Compatibility
- Older piping files (every prototype version) and all vessel-app exports load unchanged.
- The configuration file format is `schema: "piping-1"`. New fields are optional with defaults, and the stored `pipingVersion` is informational only.

### Development history (prototype numbers piping v0.1 – v0.15.1)

The configurator was built on the branch `feature/piping-isometric` under prototype numbers. The detailed entries follow, newest first.

#### Changed
- **Export / Import moved to the sidebar** (piping v0.15.1): they're now a row under Unit system at the top of the sidebar. The top bar keeps Save and 📚 Library, which leaves room for full tab labels (icon + name) at 1440 px.

#### Added
- **📚 Library — shared team configuration library** (piping v0.15.0). This is the same Library window as the vessel app v3.18.0 (one shared code block), reached through the Cloudflare Worker `surftempmapp-configs` in front of the private repo `jammu-ai/SurfTempMapp-configs`.
  - The piping app opens both piping and vessel configurations. A vessel file opens converted (as with ⬇ Import), and saving it creates a new piping configuration "… (piping)", so the legacy vessel file is never overwritten.
  - The Library button sits with Save / Export / Import. The file buttons are slightly tighter, so the top bar still shows tab labels at 1440 px.

#### Fixed
- **Old vessel files and single-row top bar** (piping v0.14.1) — vessel-app files from v3.6.0 and earlier (no dish-end settings) now get the vessel app's default Front / Rear heads (ellipsoidal, depth 0.4, 0.3 m tiles over 10→2 o'clock), as the vessel app itself does, instead of open flanged ends; the import notice names the vessel app version and says when default heads were added. The top bar stays on one row: the save status text is shorter, and when space runs out the tabs first drop their icons, then show icons only (with tooltips).

#### Added
- **Pop-up settings, units, custom lengths** (piping v0.14.0) — Line (tag, line size, OD) and Title block now open from two sidebar buttons in pop-up windows that blur the rest of the screen; the title block pop-up shows a live preview. Unit system selector moved to the top of the sidebar, as in the vessel app. ⬆ Export / ⬇ Import moved to the top bar, grouped with Save on the right; the top bar wraps onto a second row instead of hiding Save off-screen, the logo and version badge moved to the sidebar header (back in the top bar when the sidebar is hidden), and the Zone Heatmaps tab is now Heatmaps. Custom run lengths: the run length box is clearly editable (any value, 0.01 step), Draw snap has a Custom… step, and while drawing you can type an exact length and press Enter (or click) to place the run in the direction under the mouse. File format unchanged.
- **Dish ends and vessel import** (piping v0.13.0) — new Dish end component (ellipsoidal with editable depth ratio, torispherical, hemispherical, flat) that closes an open run end, with an optional square-tile head grid (pitch, clock arc or full 360°) using the vessel app's head geometry, tile layout, thermal generator and curved-area calculation unchanged. Domes and head tiles in 3D (hover shows head cells), dome symbol on the isometric, head heatmaps, a Dish ends table in Grid Data, head rows on the 3D zone details sheet, and dish ends in the dashboard (KPIs, zone cards, trend, top 10, locator pins, history) and in the mockup generator. Custom OD limit raised to 10 m for vessel shells.
- **Import of vessel-app files** — configurations exported by the vessel app (schemaVersion "1") load directly: the vessel becomes one East run with front and rear dish ends, its zones, head grids, thermal data (zone rows re-ordered so every reading keeps its clock position) and spec fields; Save then stores it as a piping file. Existing piping files load unchanged (verified against v0.12.1).
- **Pin filter in the 3D locator** (piping v0.12.1) — Alarm / Alarm + Warning switch shows only alarm pins (and their temperature tags) or both; the header keeps the full counts.
- **Mockup data generator** (piping v0.12.0) — 🎲 pop-up (sidebar Thermal section and Dashboard header) that creates random cold or hot spots (per the use case), optionally spread over all zones, with normal temperature, day-to-day variation, spot count, depth range, size and a drift-start window; it can also set the Warning / Alarm limits and fit the colour scale. Each spot develops gradually from its start date to today (strongest at its centre, weaker on neighbouring points); the 3D map, pins and every point's 6-month history are computed from the same spots, so a cold spot shows as a gradual decline in its history. Spots are saved with the configuration.

#### Fixed
- Dashboard crashed when the data was replaced while it was open (one render used the old, empty readings).

- **Pin temperatures and 6-month point history** (piping v0.11.0) — every alarm / warning pin in the 3D locator carries a temperature tag (fixed size, status-coloured outline, placed without overlap). Clicking a pin (or a top-10 row) opens a point-history panel: six months of simulated daily readings and a 7-day average, the warning / alarm limits, the drift onset, the dates the average crossed each limit, the 8-week trend (°C per week) and, while still short of alarm, a projected alarm date. Flagged points follow the expected signature of a developing cold (or hot) spot — steady at the line's normal level, then a gradual drift to today's reading; healthy points stay flat. Histories are seeded per point, so a point always shows the same history.
- **3D locator on the dashboard** (piping v0.10.0) — pipe model with a pin on every flagged point (alarm pins red and pulsing, warning pins amber). Highlight mode greys the piping so the pins stand out; Thermal mode shows the live colour map. Clicking a row in the top-10 table flies the camera to that point and labels it (temperature, zone, run, position, clock); ⤢ Reset view returns to the whole line. Follows the simulated live feed.
- **Monitoring dashboard (mockup)** (piping v0.9.0) — new Dashboard tab: overall status banner (Normal / Warning / Alarm with icon + label), KPI tiles (max / min with location, average, flagged points, coverage), per-zone min–avg–max bars on the colour scale with Warning / Alarm limit markers, status and sparkline, a trend chart of each zone's worst reading with dashed limit lines and hover readout, top 10 hottest / coldest points with zone, run, position and clock, and an event log of zone status changes. Warning / Alarm limits are editable (defaults from the colour scale, saved with the configuration). ▶ Live (simulated) makes readings drift every 2 s around the generated scan.
- **Zone length in the zone details** (piping v0.8.3) — LENGTH column on the 3D isometric sheet: total run length covered by each zone (sum of its runs), with a grand total.

#### Fixed
- **Neater 3D run numbers** (piping v0.8.2) — run tags are now a screen-space overlay: constant small size at any zoom, short leader to the middle of the run, and placed in the first free spot clear of other tags, the toolbar and the sheet (instead of 3D sprites that grew with zoom and overlapped). The help line is hidden while the sheet is shown (it ran under the title block). Wheel zoom now zooms toward the cursor.

#### Added
- **Run numbers in the 3D view** (piping v0.8.1) — S# Runs toggle labels every run (S1, S2 …) beside its middle, matching the RUNS column of the zone details and the route table; labels stay on top of the pipes and are included in the ⬇ PNG export.
- **Fixed thermal colour scale** (piping v0.8.0) — Thermal → Colour scale: Auto (follows the current min / max, as before) or Fixed (your own min / max in the display unit). The fixed scale applies to every view — drawing, 3D, heatmaps, legend, hover colours and PNG exports — so drawings stay comparable between scans; values outside the scale show the end colours and a note shows the data range. Switching to Fixed starts from the current data range rounded outward. Hot / cold cell flagging uses the scale in use. Saved with the configuration.
- **Use case: hot spot or cold spot detection** (piping v0.7.0) — Thermal → Use case selects 🔥 Hot spot or ❄ Cold spot. It drives the simulation (spots above or below the base temperature; sliders relabelled) and which cells are flagged (top / bottom 20 % of the temperature range): Grid Data column Hot / Cold cells, a flagged-cells column on the 3D zone details sheet, outlined cells and counts on the heatmaps, and a ⚠ marker in the 3D hover. Shown as an automatic USE CASE row in the title block and saved with the configuration.
- **Drawing sheet on the 3D isometric view** (piping v0.6.0) — in Isometric mode the 3D view shows a Zone details table (colour, runs, arc, grid size, number of grid points, area covered, totals) above the title block; the view is fitted into the space left beside / above the sheet. ▭ Sheet hides / shows it; ⬇ PNG saves the view with the sheet.
- **Thermal map continues over the elbows** (piping v0.5.3) — in 3D, the part of a run that lies inside an elbow (tangent point to corner) is drawn on the bend: each run's zone covers its half of the bend, cells are subdivided along the curve and the clock frame turns with the pipe. Cell counts and data are unchanged (run lengths stay centre-to-centre); hover works on bend cells.

#### Fixed
- **3D elbows and reducer joints** (piping v0.5.2) — bends are now real 90° long-radius elbows (bend radius 1.5 × OD, reduced to fit short runs) tangent to both runs, instead of a ball at the corner; tees no longer get a ball where a straight-through run exists. Straight pipe is cut back at elbows and reducers so the pipe ends meet the elbow / reducer cone exactly (automatic and manual reducers), and the 3D zone grid is drawn only over the straight pipe.

- **3D thermal map follows the pipe surface** (piping v0.5.1) — each grid cell was one flat panel, so on large pipes with few cells around (e.g. 8 cells on 30") the panels cut chords through the pipe and only their edges showed. Cells are now split into ≤5° facets with arc-shaped borders; hover still reports the right cell.

#### Added
- **Zones across multiple runs** (piping v0.5.0) — pick any number of runs per zone with the run chips in the zone editor. One run keeps start / length; several runs are each covered fully. Each run is its own grid section (sizes may differ) sharing the clock arc and pitches; drawing, 3D, heatmaps (one per section), grid table (section rows under the zone) and thermal generation all follow. Older files with single-run zones load unchanged.
- **Full 360° zones** — Arc / Full 360° switch in the zone editor; the clock dial now draws the full ring, and in 360° mode a click on the dial moves the grid seam (previously the dial topped out at 330°).

#### Fixed
- Thermal data is stamped with the grid layout it was generated for; changing a zone's arc, start, length, pitch or size now clears its stale values even when the cell counts happen to match.

- **Automatic reducers / reducing fittings** (piping v0.4.1) — where two runs of different size meet in a straight line, a concentric reducer is drawn automatically at the joint with the wide end toward the larger run (iso symbol with sizes, 3D cone). Size changes at an elbow or tee are annotated as reducing elbow / tee. All are listed under Grid Data → Automatic fittings. The manual Reducer component stays for size changes part-way along a run.

#### Fixed
- 3D view zoom: a large wheel/trackpad step could collapse the view to nothing (blank canvas); zoom is now exponential and capped per step.
- Save: if the browser hands back a file but refuses to write it, a copy is downloaded instead of only showing "Save failed"; a manual 💾 Save on a broken link asks for a new location.

- **Per-run pipe sizes** (piping v0.4.0) — each run has a Size (inherit ↳ or any NPS ½"–100"); downstream runs inherit it. Line weight on the drawing follows the size, run labels show it (e.g. `S5 · 2000 mm · 6"→4"`), 3D pipe diameters, zone grids and the route table follow.
- **Custom title block** — editable heading, logo on/off, any number of fields (add / remove / reorder) plus optional automatic rows (line, sizes, total length, runs, zones, components). Drawn as SVG; Fit keeps the route clear of it.
- **Save** — 💾 Save in the top bar with auto-save toggle and status, same behaviour as the vessel app (first save asks where; Export/Import link the file; download fallback in other browsers). Configuration now includes run sizes and the title block.
- **⬇ PNG / ⬇ SVG** on the Isometric tab save the drawing sheet as shown, including title block and north arrow.
- **3D isometric view** (piping v0.3.0) — 3D View now has a Perspective / Isometric switch. Isometric uses an orthographic camera at the true isometric angle, oriented like the 2D drawing (North up-right, East down-right, Up vertical); rotation is locked there (drag pans, wheel zooms), hover tooltips still work.
- **Components on the piping isometric** (piping v0.2.0) — valves (gate, globe, ball, check, butterfly, control), reducers (concentric / eccentric), flange pairs, shell & tube heat exchangers, pumps and instruments (TI, TT, PI, PT, FI).
  - Place by clicking on a run in the Isometric tab (✛ Place on drawing) or drop at the middle of the selected run; edit tag, run, position and size in the sidebar.
  - Standard iso symbols with tags on the drawing; 3D models in the 3D view; Components table in Grid Data; saved in JSON export/import.
  - Reducers change the line size from their position onward (rest of the run and all downstream runs): pipe diameter in 3D, Size column in the route table and zone grids all follow; a zone spanning a reducer shows a warning.
- **Pipe sizes up to NPS 100"** (piping v0.1.1) — size list extended with 22" and 26"–100" (OD = NPS × 25.4 mm); custom OD limit raised to 3 m.
- **`piping-configurator.html` v0.1.0 (prototype, separate file — main app untouched)** — piping asset type with:
  - Isometric drawing creator: draw runs by mouse (snaps to the iso axes and a snap step) or with a direction pad + length; branching from any node creates a tee; elbows/tees detected automatically; North-up-right plant iso with north arrow, run dimensions, elevations and title block.
  - Measurement zones on straight runs (start, length, clock arc, pitch along/around), simulated thermal generation (same generator as the vessel app), 3D pipe view with grid patches and hover tooltips, per-zone heatmaps, route and grid data tables, JSON export/import.
  - Vessel / Piping asset switch in the top bar (Vessel opened the existing vessel app; removed in v4.0.1).
  - Clock convention: looking downstream, 12 o'clock = top on horizontal runs, North on vertical runs.

## [v3.18.0] — 2026-12-26 — Vessel app

### Added
- **📚 Library — shared team configuration library.** A new button in the top bar opens the library window.
  - **Storage:** configurations live in the private repo `jammu-ai/SurfTempMapp-configs` (`configs/<Client>/<Site>/<Asset>/<name>.json`, listed in `index.json`). The app reaches it through the Cloudflare Worker `surftempmapp-configs` (source in `worker/`), which holds the GitHub token. The team enters a shared team password and their name once per browser; no GitHub accounts are needed.
  - **Browse and open:** searchable list grouped by client › site, showing type, app version, who saved and when. Configurations open through the normal import path, so every legacy file format keeps loading. Piping configurations are listed, but open only in the piping app.
  - **Save:** "Save changes" writes back to the open configuration, even if its file name is a legacy one. A different client / site / asset / name saves a new configuration. Each save is a commit naming the person.
  - **Conflicts:** if someone else saved the same configuration in between, the save is refused and names who and when; "Save as a copy" or "Open their version" are offered. Nothing is overwritten.
  - **Versions:** every configuration's history is listed; an older version can be opened and saved as the latest.
  - **Unsaved work:** opening another configuration with unsaved changes asks for a second click ("Discard changes & open").
- The Library window is one shared code block, kept identical in the piping app.

### Changed
- Top-bar tab padding trimmed slightly so the new Library button fits at 1440 px.
- The export file format is unchanged (same keys and content as v3.17.1).

## [v3.17.1] — 2026-10-03

### Fixed
- **Save / Export now open the save-location (folder) dialog when run from the launcher** — the launcher mounted the app in a `blob:` URL iframe, which Chrome treats as cross-origin when the launcher is opened from disk, so the file picker was refused. The launcher now mounts the app via `srcdoc` (same-origin).
- If the browser still refuses the picker (`SecurityError`), Export falls back to a download and Import to the plain file input, with a message explaining how to get Save / auto-save (open the app file directly in Chrome or Edge).

## [v3.17.0] — 2026-10-03

### Added
- **💾 Save button in the top bar** — saves the current configuration to the linked `.json` file (the file last exported or imported). If no file is linked yet, Save opens the Export dialog first.
- **Auto-save toggle** — when enabled (default), changes are written back to the linked file ~1 s after editing stops; disable it to save only on demand. A status indicator shows Saved / Unsaved changes / Saving… / Save failed plus the linked filename.

### Changed
- **Export / Import use the File System Access API** (Chrome/Edge) so the chosen file can be written back to. Browsers without the API keep the previous behaviour (download / file input), and Save falls back to downloading a copy.
- Import/export logic refactored into `buildPayload()` / `applyConfig()`; imports are applied in one batched render.
- Help tab updated with Save and Auto-save behaviour.

## [v3.16.0] — 2026-08-26

### Added
- **Accurate 3D Curved Surface Area Calculation for Dished Head Grids** — Added `computeHeadGridArea(end, diameter, zones, idx)` to integrate the 3D surface area cell-by-cell over all active dished head grid tiles ($A_{\text{grid, 3D}} = \sum P_{grid}^2 \sqrt{1 + \frac{H^2 r_c^2}{R^4(1-r_c^2/R^2)}}$). Updated the `Measurement Density` row in `SpecTab` to display the exact 3D grid surface area covered under the measurement tiles alongside plan-view grid area and grid count.

## [v3.15.0] — 2026-08-26

### Added
- **Enriched Spec Table Location & Density Rows** — Restored the classic 15-row General Specification Table (`SpecTab`) parameter layout while integrating full dished head details (Front/Rear head grid tile size, cell counts, surface area $A_{head}$, crown depth $H_f, H_r$, and clock arc range) directly into the `Measurement Location` and `Measurement Density` parameter rows.

## [v3.14.0] — 2026-08-26

### Added
- **3D/Canvas Rollout 12 o'clock Center Alignment** — Updated `Rollout2D` (the canvas 2D rollout view used in the Rollout tab and 3D View side panel) to align 12 o'clock ($0^\circ$, vessel top center) to the **exact vertical center** of the unrolled rollout strip ($Y = yMid$), with 6 o'clock ($180^\circ$) at the top and bottom split seams.
- **Canvas Rollout 1:1 Square Grid Scaling** — Equalized axial and circumferential scale factors in `Rollout2D` so $300\text{mm} \times 300\text{mm}$ grid cells render as **true 1:1 squares** across both shell zones and dished head surface elevation curves.

## [v3.13.0] — 2026-08-26

### Added
- **Uniform 1:1 Aspect Scale Grid Alignment** — Equalized the pixels-per-metre scale factors along both the axial X-axis ($\text{scaleX}$) and circumferential Y-axis ($\text{scaleY}$) in `SurfaceRolloutSchematic` and `Rollout2D`. Square grid cells ($300\text{mm} \times 300\text{mm}$) now render with true 1:1 square proportions across both the unrolled cylindrical shell plate strip and the dished head disc diagrams, eliminating aspect ratio stretching.

## [v3.12.0] — 2026-08-26

### Added
- **Default Dished Head Grid Activation** — Enabled dished head grids by default (`gridEnabled: true`) with $300\text{mm} \times 300\text{mm}$ pitch for Front and Rear dished heads, ensuring measurement grids are automatically displayed across 3D views, 2D rollout schematics, and drawing sheets.
- **Specification Table Dished Head Details** — Updated `SpecTab` (General Specification Table) to auto-calculate and display Front Head ($H_f$), Rear Head ($H_r$), and overall vessel length ($OAL$) details, including shell cells, dished head cells, and total asset sensing points.

### Fixed
- **3D Surface Rollout Grid Mesh Offset** — Optimized `GRID_OFF` offset and line material opacity in `buildVessel`, eliminating Z-fighting and ensuring 3D dished head surface grids sit crisply over the dome meshes.

## [v3.11.0] — 2026-08-26

### Added
- **90° Clockwise Rotated Dished Head 2D Grid Alignment** — Applied a $90^\circ$ Clockwise rotation transform to both Front and Rear Dished Head 2D Disc Grid Diagrams flanking the unrolled shell plate development. The 12 o'clock joining point of the dished head disc now points horizontally to the Right (directly touching the Tangent Line weld seam $T.L.$), aligning the 2D Cartesian measurement grid ($300\text{mm} \times 300\text{mm}$ square tiles) with standard pressure vessel sheet metal surface development guidelines.

## [v3.10.0] — 2026-08-26

### Added
- **Grid-Aligned Dished Head 2D Disc Diagrams** — Positioned Front and Rear Head 2D Disc Grid Diagrams directly beside the unrolled shell plate development (flanking the left and right Tangent Lines). The disc diagrams are rotated and scaled so that the 12 o'clock ($0^\circ$) top center aligns with the middle height of the shell rollout strip, allowing dish-end grid lines ($300\text{mm} \times 300\text{mm}$ square tiles) to match shell zone grid lines 1-to-1 horizontally across the Tangent Lines.

### Fixed
- **Dimension De-Collision** — Re-architected dimension line bands into dedicated non-overlapping horizontal and vertical offsets:
  - Top Band 1 ($OAL$ overall vessel length in blue)
  - Top Band 2 ($H_f, H_r$ front and rear crown depth in red)
  - Left Y-Axis Band ($180^\circ \to 0^\circ \to 180^\circ$ angular degree ticks and `ANGULAR POSITION` title)
  - Bottom X-Axis Band (Axial distance from T.L. in metres)

## [v3.9.0] — 2026-08-26

### Added
- **2-Tier Engineering Surface Development Layout** — Restructured `SurfaceRolloutSchematic` into a formal 2-tier pressure vessel fabrication drawing layout (ASME / ISO standard). Top tier contains the unrolled cylindrical shell plate development ($L \times \pi D$) with elevation head profile outlines, Tangent Line ($T.L.$) markers, overall vessel length ($OAL$), and zone pitch grid lines ($P_L, P_T$). Bottom tier contains dedicated Front and Rear Head 2D Flat Pattern Grid sub-panels with scale disc diagrams, exact 2D square tile grids ($300\text{mm} \times 300\text{mm}$), clock ticks (12, 3, 6, 9 o'clock), pitch, and cell count metadata.

### Fixed
- **Text & Label Overlap Fix** — Increased left axis padding (`leftPad = 80px`) and separated 2D disc diagrams into dedicated sub-panels below the shell rollout, completely resolving text collisions with Y-axis degree ticks ("ANGULAR POSITION", 180° to 180°).

## [v3.8.0] — 2026-08-26

### Added
- **2D Plan-View Dish-End Grid Diagrams** — Added true 2D plan-view disc grid diagrams for Front and Rear dished heads in `SurfaceRolloutSchematic` and `Rollout2D`. Each dish-end grid cell is rendered in its true flat 2D shape (exact $300\text{mm} \times 300\text{mm}$ square tiles) on the disc plane, complete with clock reference ticks (12, 3, 6, 9 o'clock) and thermal heatmap overlays.

### Fixed
- **Surface Development Rollout Figure Update** — Updated the Surface Development schematic layout to present a formal 3-part blueprint figure combining the unrolled shell rectangle with zone grid lines ($Cells_L \times Cells_T$) and flanking 2D dish-end grid disc diagrams alongside Tangent Line ($T.L.$) elevation section callouts.

## [v3.7.2] — 2026-08-26

### Fixed
- **Surface Development & Rollout dished-head geometry fix** — Corrected the dished-head grid transformation in `SurfaceRolloutSchematic` and `Rollout2D` by scaling axial depth `px` relative to the angular dished-head elevation boundary `depthAvail(Y)`. Dish-end grid cells now fit flush inside the dished head elevation curve without spilling into outer margins.
- **Shell Zone measurement grid lines included** — Added explicit grid line rendering ($Cells_L \times Cells_T$) for all shell zones in the Surface Development drawing, ensuring measurement pitch lines ($P_L, P_T$) are drawn in both thermal and non-thermal modes.

## [v3.7.1] — 2026-08-26

### Fixed
- **3D Dish-end grid occlusion fix** — `headSurfacePoint()` now scales depth offset `xo` by radial offset factor `off` and applies normal clearance, preventing dish-end grid lines and thermal surfaces from sinking behind or clipping into opaque vessel heads in 3D viewports (Isometric, Left, Right, Centre, Bottom)
- **Dish-end grid alignment** — `headGridLayout()` now defaults `phaseY` to align grid lines with the top rim of the vessel (`Y = R`), ensuring dish-end grids remain aligned with the top shell grid lines
- **Surface Development & Rollout enhancement** — `SurfaceRolloutSchematic` and `Rollout2D` now properly unroll and render dished-head elevation sections with continuous cell quad-polygons and thermal heatmap overlays, replacing scattered point markers with full surface development

## [v3.7.0] — 2026-08-25

### Added
- **Configurable dish/head ends** — front and rear vessel heads are now independently configurable:
  - Shape type per end: Flat, Hemispherical, or Ellipsoidal (with adjustable depth ratio)
  - Optional thermal measurement grid on each dish surface, independent of the shell's cylindrical zones — modeled as a uniform Cartesian (straight-strip) grid of a single adjustable pitch (default 300mm) draped onto the dome surface, rather than a radial/angular polar grid, so cell size stays consistent instead of converging near the center
  - Each dish-end grid can be restricted to a clock-position arc (same `ClockSelector` control used by shell zones), covering only part of the disc instead of always the full 360°
  - New "Dish Ends" sidebar section with a per-end collapsible editor, matching the existing Zone editor pattern
  - Dish-end grids render as wireframe overlays and, once thermal data is generated, as colored thermal surfaces on the dome geometry; edge cells that only partially overlap the disc are drawn as-is rather than resized to fit exactly
  - New "Dish End Grids" summary table (cell counts, pitch, arc, thermal min/max/avg/hotspots) shown alongside the existing Measurement Grid Details table
  - Fixed a latent bug in the Flat head profile that collapsed every ring to the rim radius (degenerate cap geometry); it now varies correctly from rim to center
  - Export/Import Config extended to persist dish-end shape, grid settings, and thermal data (backwards compatible — older exported files without this field still load with default dish ends)
- **Drawing Sheet tab (`⛁ Drawing Sheet`)** — exportable, A4-landscape general arrangement sheet:
  - Three-row layout of orthographic (true parallel projection) viewports: Isometric + Bottom + Isometric (Rear), Right (rear end) / Centre / Left (front end), and a full-width Surface Rollout panel
  - Isometric view carries arrow-marked zone callouts (leader line + label) pointing at each zone's location on the vessel; a second isometric view shows the opposite end
  - Right and Left views look end-on at the rear and front dish ends respectively, so independently-configured dish shapes are visible from both ends; Bottom is a true plan view looking straight up the vertical axis
  - Removed the redundant Top plan view — that space now goes to a full-width Surface Rollout panel, which reuses the existing 2D unwrapped rollout view (with an unrolled length × circumference dimension caption) plus two new small flat plan-view diagrams of the front and rear dish-end grids (drawn to scale with their own arc-restricted Cartesian cells, or a plain circle when a grid isn't enabled on that end)
  - Toggleable dimension overlay with three levels (Off / Basic / Detailed) — Basic marks overall length, diameter, and each dish end's depth; Detailed adds per-zone axial start/length
  - Reuses the Measurement Grid Details and Dish End Grids tables on the same sheet
  - "Export as Image" button rasterizes the sheet to a downloadable PNG (via html2canvas, newly added as a CDN dependency)
  - Drawing Sheet viewports now render the vessel with near-opaque materials (a new opt-in `printMode`) so the near surface properly occludes the far surface instead of both being visible superimposed — the interactive 3D tab is unaffected and keeps its translucent look
  - Dish-end grid overlays are now visible even before thermal data is generated (a light tint of the end's identity color) and draw with higher-contrast, slightly offset wireframe lines so they read clearly in small end-on views

---

## [v3.6.0] — 2026-07-17

### Added
- **Help tab (`? Help`)** — in-app reference guide covering:
  - Quick Start: 4-step numbered workflow
  - 3D View mouse controls (orbit, zoom, pan, tooltip)
  - All five views explained (3D, Rollout, Heatmaps, Grid Data, Spec)
  - Zone parameter definitions (Start Pos, Grid Length, Clock Arc, Pitch L/T)
  - Thermal Generator controls and profile descriptions
  - Unit system table (SI/MKS, CGS, Imperial, Workshop)
  - Presets reference (what each preset configures)
  - Import/Export behaviour

---

## [v3.5.0] — 2026-07-16

### Added
- **JSON Config Import / Export** — save and reload complete vessel configurations as `.json` files.
  - **⬆ Export Config** button downloads a `vessel-config-YYYY-MM-DD.json` file containing: vessel dimensions, unit system, all zone definitions, thermal generator settings, spec fields, and the current thermal data grid (full snapshot).
  - **⬇ Import** button opens a file picker; loads any exported config and restores all state instantly — including thermal data so the view looks exactly as it was saved.
  - Buttons appear in the Presets section below the three preset buttons (separated by a divider).
  - **Backwards compatible schema** (`schemaVersion: "1"`): every field is optional on import — missing fields fall back to the app's current defaults. Old config files will always be accepted as new fields are added in future versions.
  - Zone `id` values are reassigned on import (runtime-only); thermal data is keyed by zone array index so it survives the reassignment.

---

## [v3.4.5] — 2026-07-16

### Fixed
- **`bootstrap.html` stuck at "Loading…"** — replaced `location.replace(URL.createObjectURL(blob))` with `document.open(); document.write(html); document.close()`.
  - Root cause: `location.replace(blob_url)` changes the page origin to `blob:null`; Chrome blocks `fetch()` from `blob:null` to external HTTPS even with `Access-Control-Allow-Origin: *`, so the launcher's own GitHub fetch silently failed.
  - Fix keeps the `file://` origin intact so the launcher's scripts execute normally and can fetch from `raw.githubusercontent.com`.

---

## [v3.4.4] — 2026-07-16

### Added
- **`bootstrap.html`** — ultra-minimal (~35 lines of logic) file for OTA client distribution.
  - Clients receive this file **once** and never need a new copy again
  - On every open: fetches the latest `Vessel thermal mapping configurator.html` from GitHub, creates a Blob URL, and calls `location.replace()` to seamlessly replace itself with the full launcher
  - The launcher then fetches the latest `vessel-multi-zone V3.html` as before
  - Push any update to GitHub → all clients see it on their next open, zero redistribution
  - Shows XYMA logo + spinner while loading; error state + Retry button if GitHub is unreachable
  - The only hardcoded value is the raw GitHub URL for the launcher (effectively never changes)

---

## [v3.4.3] — 2026-07-16

### Added
- **XYMA Analytics logo** embedded as base64 data URI in both files (no external dependency, works offline):
  - `vessel-multi-zone V3.html` — logo displayed in the tab bar to the left of the version badge
  - `Vessel thermal mapping configurator.html` — logo at the left edge of the launcher header bar

### Changed
- Launcher renamed from `launcher.html` → `Vessel thermal mapping configurator.html`

---

## [v3.4.2] — 2026-07-16

### Fixed
- **Launcher iframe not rendering app correctly** — right-side panel (3D view, tabs) was blank
  - Added explicit `width:100%` and `height:calc(100vh - Npx)` to iframe CSS (fixed positioning alone doesn't stretch iframes like divs)
  - `updateLayout()` now also sets `frame.style.height` dynamically when the update banner shows/hides
  - `updateLayout()` called before `frame.src` is assigned so the app measures correct viewport on first render

---

## [v3.4.1] — 2026-07-16

### Added
- **`launcher.html`** — standalone wrapper page that always fetches and runs the latest version of the app from GitHub.
  - Fetches `vessel-multi-zone V3.html` from `raw.githubusercontent.com` on every open (cache-busted)
  - Parallel GitHub API call to show the last commit date in the header bar
  - Mounts fetched HTML into a full-screen `<iframe>` via Blob URL — app runs in its own context
  - Slim header bar: live version badge, last-updated date, Reload button
  - "Updated v3.x → v3.y" dismissable green banner when a new version is detected (compared via `localStorage`)
  - Loading spinner while fetching; friendly error state if GitHub is unreachable
  - Offline fallback: caches last-fetched HTML in `localStorage`; "Open cached vX.Y.Z" button on error
  - Repo made public so no auth token is required in the page source

---

## [v3.4.0] — 2026-07-16

### Added
- **Manual entry on all sliders** — value display replaced with an inline editable text field. Click to focus, type a value, press Enter or click away to apply. Escape cancels. Value is clamped to slider min/max.
- **Feet + Inches compound input for Imperial** — when unit system is set to *Imperial (ft, °F)*, every length slider shows separate `ft` and `in` fields (0–11 in) instead of decimal feet. Applies to: Shell Length, Shell Diameter, Zone Start Pos, Grid Length, Pitch L, Pitch T.
- **Version constant** (`APP_VERSION`) in script for programmatic access.
- **Version badge** (`v3.4.0`) displayed in the tab bar (top-right), always visible.
- **This CHANGELOG** document created.

---

## [v3.3.0] — 2026-07-16

### Added
- **Multi-system unit support** — dropdown in sidebar (under Vessel) to switch between:
  - SI (m, °C) — default
  - MKS (m, °C) — same as SI
  - CGS (cm, °C)
  - Imperial / USCS (ft, °F)
  - Workshop (mm, °C)
- All displayed values convert live: sliders (min/max/step/value), Grid Details Table headers and cells, Spec tab auto-computed rows, Thermal Legend, Global Min/Max/Range, 3D tooltip, Zone Heatmap 2D axis labels.
- Internal state always stored in SI (m, °C); unit conversion applied only at display layer.

---

## [v3.2.0] — 2026-07-02

### Added
- **Toggle switch** — "Show temperature data in table" under the Thermal Generator section. Thermal columns (Min, Max, Avg °C, Hotspots) hidden by default; revealed on toggle.
- **Asset Name** as first row in Spec tab — manual editable field. The 3D view badge (`👁 ...`) reflects the live value.

### Changed
- Cell count rounding changed from `Math.floor` / `Math.round` → **`Math.ceil`** throughout (grid generation, 3D build, 2D rollout, heatmap, table). Partial cells are always rounded up to match proposal totals.
- Grid area formula changed from geometric arc × length → **cell-based**: `cellsL × pitchL × cellsT × pitchT`. Totals row updated accordingly.
- Thermal data no longer pre-seeded on load; table shows "—" until Generate is clicked.

---

## [v3.1.0] — 2026-06-25

### Added
- **Spec tab** (`◈ Spec`) — General Specification table with auto-computed rows (sensing points, diameter/length, measurement location, density) and editable rows for all other parameters (application, clamping style, MOC, max temp, sensor limits, etc.).
- **Copy to Clipboard** button — writes both `text/html` (Word-compatible table with formatting) and `text/plain` (tab-separated) to the clipboard simultaneously via `ClipboardItem` API.
- **Presets menu** — "Proposal Spec", "Generator Spec", "Multi-Zone Demo" buttons to load pre-configured vessel and zone layouts.
- **Collapsible sidebar** — "◀ Hide / ▶ Show" toggle button in the tab bar.

### Changed
- Full switch to **light theme**: `#f6f8fa` background, `#ffffff` panels, `#0969da` accent, `#1f2328` primary text.
- Fonts upgraded to **IBM Plex Sans** (UI) and **IBM Plex Mono** (values/code) via Google Fonts CDN.
- Three.js renderer clear color updated to `0xf6f8fa`; grid and shell opacity adjusted for light background.
- ClockSelector enlarged (`sz=168`, `r=65`).
- SectionHead redesigned with 3px blue left-bar accent.

---

## [v3.0.0] — 2026-06-18

### Initial V3 Release

**Core features:**
- **3D interactive vessel model** — `THREE.MeshPhysicalMaterial` shell, hemispherical heads, saddle supports, nozzles. Custom `useOrbit` hook for mouse/touch orbit controls.
- **Vertex-colored BufferGeometry** — single draw call per zone for thermal overlay (replaces per-cell mesh approach). Significant WebGL performance improvement.
- **Raycasting tooltip** — `THREE.Raycaster` on mousemove detects zone cells; shows zone name, longitudinal position, clock position, grid cell index, and temperature.
- **2D Surface Rollout** — HTML5 Canvas; cylinder unwrapped with 12 o'clock at center, zones color-coded or thermally overlaid.
- **Zone Heatmap 2D** — per-zone canvas heatmap with positional axis labels.
- **Grid Details Table** — zone-by-zone summary: start, length, arc, pitches, cell counts, area, thermal stats.
- **Multi-Zone Editor** — add/remove zones, each with: Start Pos, Grid Length, arc range (ClockSelector SVG widget), Pitch L/T sliders.
- **Thermal Simulator** — profiles (Normal/Furnace/Cryogenic/Gradient/Uniform); Gaussian hotspot/coldspot injection; 5-point box-blur smoothing pass.
- **Thermal Legend** — 8-stop color gradient from cold (dark blue) to extreme (hot pink/white).
- **Split layout** — 3D view + 2D rollout side by side, Grid Details Table anchored at bottom.

**Tech stack:** React 18 + Three.js r128 + Babel-Standalone (all CDN). Single `.html` file, no build step.

---

## Versioning Policy

| Increment | When to use |
|:----------|:------------|
| **Patch** (Z) | Bug fix, label change, style tweak, no new controls |
| **Minor** (Y) | New feature, new panel/tab, new mode that doesn't break existing configs |
| **Major** (X) | Architecture rework, breaking state changes, rename of the file |

To release a new version:
1. Update `APP_VERSION` constant in the `<script>` block.
2. Update `<title>` tag in `<head>`.
3. Add a new entry to the top of this CHANGELOG (below the `---` separator after the header).
