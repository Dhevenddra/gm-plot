# SCOPE — Bangkok plot feasibility, one zone done properly

Status: **CONFIRMED by Dhevenddra** (T+01:10). Calls: DEC-006…017. Sources: `docs/BRIEF.md`,
`docs/research/00-domain-dossier.md`, `docs/research/01-verification.md`.

## 1. The problem in our words
A Bangkok developer has a plot and wants to know, before paying an architect, how much they may
build, how tall, and in what shape. The answer is a stack of four Thai legal layers (the 2013 city
plan, MR 55, MR 33 for high-rise, MR 7 for parking) that interact: FAR caps the floor area,
setbacks and a 2:1 height plane shape the volume, and three different open-space rules compete.
**User**: a developer or land acquisition analyst, at the "should we buy or develop this plot" moment.
They need a defensible number (max GFA, height, floors) and a picture they can show to partners.

## 2. The wow moment
Drag one corner of the plot on the map, or change the road from 8 m to 12 m. In the 3D view the
allowed envelope reshapes among the real Bangkok buildings, the tower design appears or fails, and
every checklist line re-ticks with its Thai clause cited. All within a frame or two, with no reload.

## 3. Scope
**Must (vertical slice)**
1. Draw or edit any polygon plot on a map; pick the road-facing edge and the road width; zone ย.10; building type condo.
2. Rule engine: FAR, OSR, permeable area, cl. 41 road setback, cl. 50 side setbacks, cl. 44 2:1 plane,
   MR 33 high-rise gates (road ≥ 10 m, frontage ≥ 12 m, 6 m clearances, 30% plot open space, FAR ≤ 10). Each rule cites its clause.
3. Envelope in 3D that follows the real outline, with each rule visibly changing it.
4. Two designs fitted to the envelope: **A, a low-rise block ≤ 23 m** (MR 55 only) and **B, a high-rise tower on a
   podium** (MR 33). Each has GFA, floors, height, FAR used, open space, and a pass/fail checklist.
5. Real site: Google Photorealistic 3D Tiles around the plot, flattened inside it. Everything recomputes live.

**Should**: a second building type, **office** (10% open space, different parking and zone road conditions) ·
parking counted in GFA and sized (MR 7 / large-building rule) · Thai land units (rai-ngan-wah) · shareable URL state ·
an "explain this number" breakdown so the floor areas visibly add up.

**Could**: zones ย.9 and พ.3 from the same table · a FAR-bonus toggle (rainwater retention, cl. 55, cap +20%) ·
sun or shadow study · PDF export · Overture extruded buildings when Google tiles fail.

**Won't (and why)**: corner or two-road plots (cl. 45/46; one road keeps the plane exact; stated in the UI) ·
the Bangkok ordinance B.E. 2544 (not verified; disclosed) · the draft 4th-revision plan (not in force) ·
automatic zone lookup (BMA GIS unreachable) · interior layouts or unit mixes beyond one average unit size · EIA.

## 4. Acceptance checks
- Reference plot 40 × 50 m (2,000 m²), ย.10, road 12 m on the long side: max GFA 16,000 m²; OSR open space
  ≥ 640 m²; permeable ≥ 320 m²; road setback 1.2 m (low-rise) or 6 m (high-rise); plane height at the 6 m line = 2 × (12 + 6) = 36 m.
- Road 8 m → design B fails "MR 33 ข้อ ๒: road ≥ 10 m"; design A still passes.
- An L-shaped or 7-vertex plot: the envelope footprint is an inward offset of the true outline, not its bounding box.
- For each design, floors × plate = GFA, and GFA / plot = FAR used, shown on screen to the m².
- Open-space requirement = max(OSR × GFA, 30% × largest floor, 30% × plot if ≥ 23 m), and the binding one is labelled.
- Dragging a vertex updates rules, envelope, designs and checklist in < 100 ms of compute; 3D stays ≥ 30 fps on a laptop iGPU.
- Self-intersecting or tiny plots are rejected with a clear message; no NaN anywhere.

## 5. Inputs and sample data
User: a polygon (map clicks), a road edge, a road width (m), a building type. Zone fixed to ย.10 (shown, with a note).
Demo: a preloaded irregular plot in a dense ย.10 area near a BTS/MRT station, so the first visit shows everything
without input. **The demo site's zone must be checked against the official 2013 land-use map** (Risk R2).
Assumptions shown in the UI: floor-to-floor 3.2 m residential and 4.0 m office, ground floor 4.5 m, average condo unit 35 m², net-to-gross ratio 0.75.

## 6. Architecture sketch
- `state/` zustand store: plot (lng/lat ring), roadEdge, roadWidth, zone, type, assumptions → URL hash.
- `geo/` lng/lat ↔ local metres (ENU at the plot centroid); polygon validity, area, edge lengths.
- `rules/` pure TS: zone table + MR 55/33/7 → `RuleSet` (values + clause refs). No React.
- `envelope/` pure TS: per-edge offsets (clipper2), then the cl. 44 half-space → stepped floor slices + an exact clipping plane.
- `designs/` pure TS: fit A and B into the envelope, maximise GFA ≤ FAR, compute metrics → `Checklist`.
- `ui/` React: a left panel (inputs, map via MapLibre + terra-draw), the centre R3F canvas, a right panel (rules, design cards).
- `scene/` R3F: `3d-tiles-renderer` (Google tiles, auth, attribution, flattening inside the plot), envelope, massing.
- One `useMemo` pipeline: inputs → rules → envelope → designs. Vitest unit tests on rules, envelope and designs with hand-computed cases.

## 7. Risks → fallback
- **R1 Google tiles** (key, billing, CORS, performance) → Overture/OSM extruded buildings baked to GeoJSON for the demo area.
- **R2 Demo-site zone unverified** → state "zone is a user assumption" in the UI; verify against the BMA map PDF; pick another site if it conflicts.
- **R3 Envelope geometry edge cases** (concave plots, offsets that collapse) → clipper2 offsets plus floor-slice fallback; tests on 5 hand-drawn shapes.
- **R4 terra-draw/MapLibre ↔ 3D sync** → draw on the map only; the 3D view is read-only from the store.
- **R5 Unread ordinance** → disclosed in the UI and the write-up; the rule table is data, so it is easy to tighten.

## 8. Ambiguities → calls (logged as DEC-006…)
1. Which zone → **ย.10** (FAR 8, inner city by mass transit: dense context, condo-friendly, no zone road condition).
2. Zone boundaries → **no lookup**; zone is fixed and labelled; demo site checked by hand.
3. Road → **one road**, user picks the edge and enters the right-of-way width; the plane is measured from its far side.
4. Second type → **office**.
5. Two designs → **A low-rise ≤ 23 m block; B podium + tower**, both auto-fitted to maximise GFA.
6. Parking → **counted in GFA**; sized by MR 7 (condo 1 per unit if units ≥ 60 m²) or 1 per 120 m² for large buildings.
7. Precedence → **the strictest rule wins**; the binding rule is labelled.
8. Height → ground to roof slab; rooftop structures excluded (MR 55 cl. 44 para. 3).
9. FAR bonus → **off by default** (it needs commitments the developer must choose); Could: a toggle.
10. Renderer → **three.js/R3F + 3d-tiles-renderer with Google Photorealistic tiles** (fits DEC-001; flattening plugin); not CesiumJS.
11. Google key → **in the client, restricted by HTTP referrer to our domains** (Map Tiles requires browser keys); never committed.
12. Language → English UI, with Thai clause names next to the English labels.

## 9. Milestone fit
- **Skeleton live T+5:30**: shell + map drawing + Google tiles at the demo site, deployed.
- **Vertical slice T+11**: Must 1–3 + design A with a checklist, live.
- **Feature complete T+25**: Must 4–5 (B, flattening) + Should (office, parking, units, explain panel).
- **Polish T+29**, **write-up facts T+32**, **v1 T+34**.
- **If we slip, cut in this order**: shareable URL → office type → parking sizing → Google tiles (→ Overture fallback).
