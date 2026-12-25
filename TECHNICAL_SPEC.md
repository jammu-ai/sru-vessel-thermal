# Surface Temperature Mapping — Technical Specification

This repository holds two single-file apps (React 18 via `React.createElement`, Three.js r128, Babel standalone, no build step):

| Part | App | File | Version series |
|:--|:--|:--|:--|
| **A** | Surface Temperature Mapping Configurator — the product | `piping-configurator.html` | v4.x |
| **B** | Vessel Thermal Mapping Dashboard — legacy, support only | `vessel-multi-zone V3.html` | v3.18.x |

Internal state is SI throughout (lengths in metres, temperatures in °C). Units are converted only at the display layer, by `makeUnits()` (SI, MKS, CGS, Imperial, Workshop mm).

---

# Part A — Surface Temperature Mapping Configurator (v4.x)

## A1. Coordinate systems

| Space | Axes | Used for |
|:--|:--|:--|
| Plant | $x$ = East, $y$ = North, $z$ = Up (metres; route starts at node `n0` = origin, EL 0) | Route model, all geometry |
| Three.js | `toThree(p) = (x, z, −y)` — Three's Y is up | 3D view |
| Isometric sheet | `isoProject(p)`: North drawn 30° above horizontal (up-right), East 30° below (down-right), Up vertical, 50 drawing units per metre | 2D drawing, PNG / SVG export |

The 3D "Isometric" camera is orthographic at $\theta = 45°$, $\phi = \arccos(1/\sqrt3)$, so it matches the 2D sheet.

## A2. Route model

- **Segments (runs).** Each run is `{id, from, dir, length, od}`.
  - `from` is a node id: `n0` or `n<segId>`, the end node of another run.
  - `dir` ∈ {E, W, N, S, U, D}.
  - `od` is `null` to inherit the size upstream.
- **`computeRoute`** walks the tree. It produces node positions, `segInfo` (p0, p1, start/end node per run) and the run order.
- **Joint types** come from the runs meeting at a node:

  | Runs at the node | Type |
  |:--|:--|
  | 0 | `origin` |
  | 1 | `end` (an open end) |
  | 2, opposite directions | `straight` |
  | 2, otherwise | `elbow` |
  | 3 or more | `tee` |

- A run cannot leave a node in a direction already used there (`canAddDir`).
- **Sizes.**
  - The line size applies from the origin.
  - A run's own `od` changes the size from its start; a manual reducer changes it part-way along a run.
  - The route then carries `pieces` (OD intervals per run), `odAt(segId, s)`, `allOds` and `maxOd`.
- **Automatic fittings.** Where the OD changes at a joint:
  - a `straight` joint gets a concentric `reducer`, wide end toward the larger run;
  - an elbow or tee is annotated as `redElbow` / `redTee`.
- **3D elbows** are 90° long-radius bends, with bend radius $R_b = \max(1.05\,r,\ \min(1.5\,OD,\ 0.45\cdot\min(L_a, L_b)))$. Straight pipe is cut back at the tangent points.

## A3. Clock convention — `pipeFrame(dir)`

Clock positions are read **looking downstream** (from a run's start node to its end node). 3 o'clock is to the observer's right.

| Run | 12 o'clock (`up`) |
|:--|:--|
| Horizontal (E/W/N/S) | top of pipe, $+z$ |
| Vertical (U/D) | North, $+y$ |

$\text{right} = \text{axis} \times \text{up}$. A surface point at distance $s$ along the run and clock angle $\varphi$ (0 = 12 o'clock, clockwise) is:

$$\mathbf{p} = \mathbf{p}_0 + s\,\hat a + r(\cos\varphi\,\hat u + \sin\varphi\,\hat r)$$

The arc span runs clockwise from `clockStartH` to `clockEndH`. **Equal hours mean the full 360°**, and the dial then sets the seam position:

$$\text{span} = \big(((h_{end}-h_{start}) \bmod 12) \ \text{or}\ 12\big)\cdot\frac{\pi}{6}$$

## A4. Measurement zones and grids

- **A zone** is `{name, segIds[], start, length, clockStartH, clockEndH, pitchL, pitchT}`.
  - With one run it covers `start … start+length` of that run.
  - With several runs it covers each run fully.
- **`zoneParts(z, route)`** splits a zone into one section per run, in route order. Each section has its own OD and grid, and its thermal data is keyed `"<zoneId>:<segId>"`.
- **Grid size** (`zoneGrid`), with $R = OD/2$:
  $$c_L = \lceil \text{length}/p_L \rceil,\qquad c_T = \lceil R\cdot\text{span}/p_T \rceil$$
  Each grid carries a signature `sig` (start, length, clocks, pitches, OD). Thermal data generated for a different layout is treated as stale even when the cell counts match (`validThermal`).
- **Bends.** In 3D, the part of a run inside an elbow (from the tangent point to the corner) is drawn on the bend, so the grid continues around it. Cell counts are unchanged, because run lengths are centre-to-centre.
- **Area** is the real covered surface: $\text{length} \times R\cdot\text{span}$ per section. It is not cells × pitch², which overstates it when the last row of cells is partial.

## A5. Dish ends (vessels)

A dish end is a component `{type:"head", subtype, segId, pos ∈ {0, L}, depthRatio, gridEnabled, gridPitch, clockStartH, clockEndH}`. It is valid only on an **open** run end (node type `end` / `origin`). A vessel is modelled as a run with a dish end at each end.

- **Profile `headProfile(end, t, R)`**, with $t \in [0,1]$ from rim to pole:
  - $r_2 = R\cos(\tfrac{\pi t}{2})$, $x_o = d\,\sin(\tfrac{\pi t}{2})$, where $d = \text{depthRatio}\cdot R$;
  - flat heads use $r_2 = R(1-t)$, $x_o = 0$.

  | Shape | Depth ratio |
  |:--|:--|
  | Ellipsoidal | 0.5 (editable) |
  | Torispherical | ≈ 0.39, drawn as an ellipse of that depth |
  | Hemispherical | 1 |
  | Flat | 0 |

- **Grid `headGridLayout`.** Square tiles of `gridPitch` on the plan view of the head, limited to the clock arc (or 360°).
  - The tiles are phase-aligned to the shell zone nearest that end on the same run (`nearestZoneForEnd`), so they line up with the shell grid.
  - Plan coordinates $(y_c, z_c)$ use the run frame: $y_c$ toward 12 o'clock, $z_c$ toward 9 o'clock.
  - `headWorld` maps them onto the dome: $\mathbf p = \mathbf p_{node} + \hat o\,x_o + \hat u\,y_c - \hat r\,z_c$.
- **Area `headArea(h)`.** Returns the tile count, the plan area and the curved (dome) area.
- **Thermal data** is keyed `"head:<componentId>"` as `{cellsRow, cellsCol, data (null outside tiles), min, max, sig}`.
- **Identical to the vessel app.** The head geometry, tile layout and head thermal generator match the vessel app exactly, so imported head data lines up cell for cell.

## A6. Thermal simulation and flagging

- **Simulation.** `generateThermalData` / `generateHeadThermal` use the generator shared with the vessel app: base temperature + uniform noise, a smoothing pass, then Gaussian spots (Part B §4).
  - The profiles are custom, furnace, cryogenic, gradient and uniform.
  - **Use case:** `hot` adds spots above the base temperature; `cold` subtracts them.
- **Colour scale.** `auto` follows the current min / max; `fixed` uses user min / max for every view, and values outside it show the end colours.
- **Flagging** (`isAnomaly`). A cell is flagged when it is in the top 20 % of the scale (hot use case) or the bottom 20 % (cold use case), with `ANOMALY_BAND = 0.2`.

## A7. Monitoring dashboard (mockup)

- **Content.** Status banner, KPIs (min / max with location, average, flagged points, coverage), per-zone min / avg / max bars against the Warning / Alarm limits (`alarmLimits`), a trend chart, the top 10 points and an event log. ▶ Live drifts the readings every 2 s.
- **3D locator.** A pin marks every alarm / warning point, with a temperature tag. Clicking a pin or a top-10 row opens the point's history.
- **6-month point history** (`pointHistory`). Daily readings, seeded per point so they are repeatable, plus a 7-day average.
  - A flagged point stays steady at the line's normal level, then drifts gradually to today's value.
  - The panel shows the limit-crossing dates, the 8-week trend (°C/week) and a projected alarm date.
- **Mockup generator** (`buildMockData`). Random spots `{key, r, c, depth, sigma, onset}`, optionally spread over all zones and dish ends.
  - The 3D map, the pins and every history are computed from the same spots.
  - The spots are saved with the configuration (`mockData`).

## A8. Configuration file — `schema: "piping-1"`

```text
{ schema:"piping-1", pipingVersion, savedAt, line:{tag, od}, unitSystem,
  segments:[{id, from, dir, length, od|null}],
  zones:[{name, segIds, start, length, clockStartH, clockEndH, pitchL, pitchT}],
  components:[{type, subtype, tag, segId, pos, newOd?, hxLength?, hxDia?, (head: depthRatio, gridEnabled, gridPitch, clockStartH, clockEndH)}],
  titleBlock, useCase, colorScale, alarmLimits, mockData, thermalGen,
  thermalData:{ <zoneIndex>: { parts: { <segId>: {cellsL, cellsT, data, min, max, sig} } } },
  headThermal:{ <componentIndex>: {cellsRow, cellsCol, data, min, max, sig} },
  specFields? }
```

- **Compatibility.** Every field added since the first prototype is optional and has a default, so files from every earlier version load unchanged. They are verified by comparing the Grid Data tables against older builds.
- `pipingVersion` is informational only; the loader never reads it.

### Vessel-app files (`schemaVersion: "1"`, any v3.x)

`isVesselConfig` detects these files and `convertVesselConfig` converts them before loading:

- **The vessel becomes one East run**, with length = shell length and OD = shell diameter. Its zones become single-run zones (`gridStart → start`, `gridLength → length`, same clocks and pitches).
- **`headEnds[0/1]`** become dish ends at `pos 0` and `pos L`. Files without `headEnds` (v3.6.0 and earlier) get the vessel app's default heads, just as the vessel app does: ellipsoidal, depth 0.4, 0.3 m tiles over 10→2 o'clock.
- **Zone thermal rows are reversed.** The vessel app orders rows from the end clock to the start clock, the configurator from start to end, so reversing keeps every reading at its clock position. Head thermal data is copied unchanged, because the layout is identical.
- **`specFields`** are kept and re-exported; the asset name fills the title-block PROJECT field.
- **The imported file is not linked.** Save asks where to store it as a piping file, so the original vessel file is never overwritten.

## A9. 📚 Team library

```mermaid
graph LR
  A[App: LibraryModal] -->|X-Team-Key| W[Cloudflare Worker surftempmapp-configs]
  W -->|GITHUB_TOKEN secret| G[(Private repo jammu-ai/SurfTempMapp-configs)]
```

- **Storage.** The repo holds `configs/<Client>/<Site>/<Asset>/<name>.json` (one file per configuration, stored exactly as exported) and an `index.json` list of `{path, title, client, site, asset, kind, appVersion, savedBy, savedAt}`.
- **Worker** (`worker/worker.js`). All requests need `X-Team-Key` (the team password, compared in constant time) except `/health`.

  | Endpoint | Purpose |
  |:--|:--|
  | `GET /health` | Is the token set, and can it read the repo |
  | `GET /ping` | Check the password |
  | `GET /list` | The `index.json` entries |
  | `GET /file?path=…[&ref=sha]` | `{text, sha}` of a file or an older version |
  | `PUT /file {path, text, sha\|null, savedBy, meta}` | Commit "Save <title> — <name>", then update `index.json` (retried if two saves meet) |
  | `GET /history?path=…` | Versions of a file, with who saved each |

  - Paths are restricted to `configs/**.json` (no `..`, no hidden segments). CORS is `*`, because authorisation is by header, not cookies.
- **Conflict rule.** A save carries the `sha` of the version that was opened. If the file changed since then, GitHub rejects the write and the Worker returns **409** with who saved last and when. Nothing is ever overwritten.
  - Saving under a new name to an existing path is also refused.
  - The app offers "Save as a copy" or "Open their version".
- **App side.** The same `LibraryModal` code block sits in both apps, between `CONFIGURATION LIBRARY — shared block` markers, and must stay identical.
  - Opening a file uses the normal import path (`loadConfigText`), so legacy formats load.
  - Unchanged client / site / asset / name saves back to the opened file; anything changed saves a new configuration.
  - Opening an older version and saving it makes it the latest.
  - In the configurator, a vessel file opens converted and saves as a new "… (piping)" configuration.

## A10. Hosting and launch

- **Chain.** https://xyma-tools.pages.dev/su-te-ma/ (hub repo `jammu-ai/xyma-tools`) → launcher `Surface temperature mapping configurator.html` → `https://raw.githubusercontent.com/jammu-ai/sru-vessel-thermal/master/piping-configurator.html`.
- **The launcher** mounts the app in a `srcdoc` iframe (same origin, so the File System Access dialogs work). It caches the last good copy (`stm_*` localStorage keys) for offline use and reads `PIPING_VERSION` for its badge.
- **The hub card's version badge** reads the `<title>` (first 4 KB, `Range` request). A push to `master` therefore reaches the hub with no redeploy.
- **Opening `piping-configurator.html` directly** in Chrome or Edge also works. It is the most reliable way to Save / auto-save to a local file.

---

# Part B — Vessel Thermal Mapping Dashboard (legacy, v3.x)

The original single-vessel app, kept for support. Its exports import into the configurator (Part A8). On opening, v3.18.1 shows a notice pointing to the configurator.

This part details the engineering math, coordinate transformations, simulation algorithms and code architecture of `vessel-multi-zone V3.html`.

## 1. Coordinate Systems & Geometry

The application maps data between three distinct coordinate spaces:
1. **3D World Space (Three.js)**: Cartesian $(X, Y, Z)$ coordinates where the vessel lies horizontally along the $X$-axis.
2. **2D Rollout Space (Unwrapped Surface)**: Plane $(x, y)$ coordinates representing the unwrapped cylinder shell.
3. **Discrete Grid Space (Measurement Cells)**: Matrix indices $(r, c)$ corresponding to the transverse and longitudinal cell divisions of a zone.

```mermaid
graph TD
    A[3D World Space X, Y, Z] <-->|Cylindrical Projection| B[2D Rollout Space x, y]
    B <-->|Grid Pitch Discretization| C[Discrete Grid Space row, col]
```

### 1.1 Vessel Parameters
- **Shell Length ($L$)**: Extent of the cylinder along the $X$-axis.
- **Diameter ($D$)**: Outer diameter of the shell.
- **Shell Radius ($R$)**: $R = D / 2$.
- **Head Depth ($h_d$)**: Depth of the hemispherical/ellipsoidal heads on either end ($x < 0$ and $x > L$), set to $R \times 0.4$.

---

## 2. Mathematical Transformations

### 2.1 Clock Hour to Angular Position
In industrial vessel inspection, circumferential position is referenced via a 12-hour clock face when viewing the vessel from the left end. 
- **12 o'clock** represents the top center ($0$ rad or $\pi/2$ rad relative to normal axis).
- **3 o'clock** represents the right side.
- **6 o'clock** represents the bottom center.
- **9 o'clock** represents the left side.

The conversion from clock hour $h \in [1, 12]$ to angle $\theta$ (in radians, measured counter-clockwise from the positive Z-axis in Three.js coordinates) is defined in `clockToAngle`:

$$\theta = \left( -\frac{(h \pmod{12}) \cdot \pi}{6} + 2\pi \right) \pmod{2\pi}$$

### 2.2 Arc Span and Circumferential Mapping
A zone is bounded by starting hour $h_{start}$ and ending hour $h_{end}$. The clockwise angular sweep (span) $\Delta\theta$ is calculated in `getArc`:

$$\theta_{start} = \text{clockToAngle}(h_{end})$$
$$\theta_{end} = \text{clockToAngle}(h_{start})$$
$$\Delta\theta = (\theta_{end} - \theta_{start}) \pmod{2\pi}$$

If $\Delta\theta \le 0.001$, it is set to $\Delta\theta + 2\pi$ to handle wrapping.
The circumferential arc length $S$ of the zone on the cylinder surface is:

$$S = R \cdot \Delta\theta$$

### 2.3 Clock Hour to 2D Rollout Y-Coordinate
For the unwrapped 2D canvas, the vertical axis represents the total circumference $C = \pi D$. 12 o'clock is centered at $C/2$. The Y-coordinate mapping for hour $h$ is defined in `clockHourToY`:

$$y = \left( \left( \frac{C}{2} - (h \pmod{12}) \cdot \frac{C}{12} \right) \pmod C + C \right) \pmod C$$

---

## 3. Discretization & Grid Sizing

Each zone has a specified:
- **Longitudinal pitch ($P_L$)**: The distance between measurement points along the length.
- **Transverse pitch ($P_T$)**: The distance between measurement points along the arc sweep.

The number of cells in the longitudinal direction ($N_L$) and transverse direction ($N_T$) is calculated as:

$$N_L = \max\left(1, \left\lfloor \frac{\Delta x}{P_L} \right\rfloor\right)$$

$$N_T = \max\left(1, \left\lfloor \frac{R \cdot \Delta\theta}{P_T} \right\rfloor\right)$$

---

## 4. Thermal Data Simulation Algorithm

The thermal simulation creates dynamic, realistic temperature maps using a combination of random noise, spatial smoothing, and Gaussian heat/cold source distribution. The logic is defined in `generateThermalData`:

```
Initialize Grid Matrix with dimensions (N_T x N_L)
For each cell (r, c):
    Set Temp(r, c) = BaseTemp + Random(-1, 1) * Variance

Apply 5-Point Box Blur Smoothing Pass:
    SmoothTemp(r, c) = [ Temp(r,c) + Neighbors(up, down, left, right) ] / Count

For each Hotspot (1 to HotspotCount):
    Select random center coordinates (Hr, Hc)
    Calculate random radius = HotspotRadius * Random(0.75, 1.25)
    For each cell (r, c):
        d = sqrt((r - Hr)^2 + (c - Hc)^2)
        GaussianIntensity = exp(-d^2 / (2 * radius^2))
        Temp(r, c) += HotspotIntensity * GaussianIntensity * Random(0.85, 1.15)
```

### Gaussian Influence Formula
The thermal impact of a hotspot at cell distance $d$ from the center is modeled as:

$$T_{\text{add}}(d) = I \cdot e^{-\frac{d^2}{2\sigma^2}} \cdot \eta$$

Where:
- $I$ is the intensity ($^\circ\text{C}$).
- $\sigma$ is the spot radius in grid cells.
- $\eta \sim \mathcal{U}(0.85, 1.15)$ is a scaling factor for local noise.

---

## 5. UI Architecture and Data Flow

The application is built around standard React unidirectional data flow:

```mermaid
graph TD
    A[App Component State] -->|Parameters & Data| B[ThreeCanvas 3D View]
    A -->|Parameters & Data| C[Rollout2D Unwrapped View]
    A -->|Parameters & Data| D[ZoneHeatmap2D Detail Views]
    A -->|Parameters & Data| E[GridDetailsTable]
    A -->|Callback Handlers| F[Left Control Panel / Editors]
    F -->|Modifies State| A
```

- **State Management**: Key values (vessel dimension, zones array, thermal maps, editor expanded state) live in the top-level `App` component.
- **Three.js Synchronization**: The `ThreeCanvas` component initializes the WebGLRenderer, Scene, and Camera. Whenever the vessel dimensions or zones configuration changes, it rebuilds the meshes dynamically in `buildVessel` and updates the scene.
- **Orbit Controls Hook**: The custom `useOrbit` hook intercepts pointer events on the canvas, recalculating camera position using spherical coordinates:
  $$X = X_{target} + r \cdot \sin\phi \cdot \cos\theta$$
  $$Y = Y_{target} + r \cdot \cos\phi$$
  $$Z = Z_{target} + r \cdot \sin\phi \cdot \sin\theta$$
