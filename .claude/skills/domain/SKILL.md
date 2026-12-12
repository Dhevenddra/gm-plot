---
name: domain
description: Domain knowledge for the assignment's problem - glossary, units, rules, data formats, sample data and correctness checks. Read before writing or reviewing any domain logic. Filled in after the brief is known.
---
# Domain knowledge — Bangkok plot feasibility (zone ย.10)

Depth and Thai quotes: `docs/research/01-verification.md` (primary, verified) and
`docs/research/00-domain-dossier.md` (pre-research; trust only where 01 confirms). Calls: DEC-006…017.

## The problem in one paragraph
A developer draws a plot in Bangkok, marks the road it faces and picks a building type. Four legal
layers decide what may be built: the **2013 Bangkok Comprehensive Plan** (FAR, open-space ratio,
permeable area, permitted uses per zone), **MR 55** (setbacks, the 2:1 height plane, open space for
every building), **MR 33** (extra rules once a building is ≥ 23 m high or ≥ 10,000 m²) and **MR 7**
(parking). The strictest applicable rule wins. We output the rules with their clauses, the 3D
envelope, and two designs (low-rise ≤ 23 m, podium + tower) with pass/fail checklists.

## Glossary
- **ผังเมืองรวม กทม. 2556** — the 2013 city plan (gazette 16 May 2013). In force; the 4th revision is a draft, ignored.
- **ย.1–ย.10 / พ.1–พ.5** — residential / commercial zones. We use **พ.5** (commercial, ข้อ ๒๒: FAR 10, OSR 3%), the demo lot's zone on the 2013 map (DEC-026), and **ย.10** (high-density residential, ข้อ ๑๗: FAR 8, OSR 4%) as the second choice.
- **FAR (อัตราส่วนพื้นที่อาคารรวมต่อพื้นที่ดิน)** — total floor area of all floors of all buildings ÷ plot area.
- **GFA (พื้นที่อาคารรวม)** — total floor area, all floors; **includes parking** (DEC-011).
- **OSR (อัตราส่วนของที่ว่างต่อพื้นที่อาคารรวม)** — uncovered open space ÷ **GFA**, as a %.
- **ที่ว่างอันปราศจากสิ่งปกคลุม** — open space with nothing over it (no roof or slab above).
- **พื้นที่น้ำซึมผ่านได้** — permeable, planted ground; a share of the required open space.
- **Right-of-way (เขตทาง)** — the full legal road width, boundary to boundary. The user enters it.
- **อาคารสูง (high-rise)** — height ≥ 23 m. **อาคารขนาดใหญ่พิเศษ** — GFA ≥ 10,000 m². Either triggers MR 33.
- **อาคารอยู่อาศัยรวม / อาคารชุด** — residential building with several households / condominium.
- **Envelope** — the 3D volume a building may occupy after setbacks and the height plane.
- **Podium / tower** — a low wide base (often parking and amenities) under a slender tower.

## Units and conventions
- Metres and m². Thai land units shown alongside: 1 rai = 1,600 m² = 4 ngan; 1 ngan = 400 m² = 100 sq wah; 1 sq wah = 4 m². Format "1-2-50 rai-ngan-wah".
- Coordinates: input in WGS84 lng/lat. Compute in local ENU metres (x east, y north) about the plot centroid; equirectangular is fine at plot scale (< 1 km).
- Polygons: counter-clockwise, no repeated closing vertex inside our types, no self-intersections.
- Heights from the ground (road level assumed equal) to the roof slab; rooftop structures excluded (MR 55 ข้อ ๔๔ para. 3).
- Rounding: floors are integers (round down); areas shown to 1 m²; ratios to 2 decimals; never round before the checks.
- Assumptions (shown in the UI, editable later): floor-to-floor 3.2 m residential, 4.0 m office, ground floor 4.5 m; net-to-gross 0.75; average condo unit 35 m²; parking 30 m² gross per space (incl. aisles) [assumption].

## Rules that matter (zone ย.10, condo unless noted)
| # | Rule | Value | Source |
|---|---|---|---|
| R1 | Max FAR | 8 : 1 (condo/office) | Plan ข้อ ๑๗(๑) |
| R2 | Min OSR | 4% of GFA, and never below the building-control open-space minimum | Plan ข้อ ๑๗(๒) |
| R3 | Permeable area | ≥ 50% of the open space required by R2 | Plan ข้อ ๑๗(๒) |
| R4 | FAR bonus | off (DEC-014); if on, ≤ +20% combined | Plan ข้อ ๕๒–๕๗ |
| R5 | Open space, every building | residential ≥ 30% of the **largest floor**; non-residential 10% | MR 55 ข้อ ๓๓ |
| R6 | Road setback (building > 2 storeys or > 8 m) | road < 10 m: 6 m from the **centreline** → offset from the plot edge = max(0, 6 − w/2); 10–20 m: w/10 from the boundary; > 20 m: 2 m from the boundary. Road < 6 m, any building: 3 m from the centreline | MR 55 ข้อ ๔๑ |
| R7 | Height plane | height at any point ≤ 2 × horizontal distance to the **far** boundary of the nearest road: h ≤ 2·(w + d), d = distance from the plot's road edge | MR 55 ข้อ ๔๔ |
| R8 | Side/rear setback (walls with openings) | ≤ 9 m high: 2 m; 9 m to < 23 m: 3 m. Blank walls ≥ 0.5 m (we use the open-wall values) | MR 55 ข้อ ๕๐ |
| R9 | High-rise road gate | frontage ≥ 12 m on a road ≥ 10 m (GFA ≤ 30,000 m²); road ≥ 18 m if GFA > 30,000 m² | MR 33 ข้อ ๒ |
| R10 | High-rise clearances | ≥ 6 m from every boundary and from the road; a 6 m road or open space around it for fire access | MR 33 ข้อ ๓, ๔ |
| R11 | High-rise FAR cap | ≤ 10 (non-binding under R1) | MR 33 ข้อ ๕ |
| R12 | High-rise open space | residential ≥ 30% of the **plot**; non-residential 10% | MR 33 ข้อ ๖ |
| R13 | Parking | condo with units ≥ 60 m²: 1 per unit (inner Bangkok); office: 1 per 60 m²; large building: max(sum of uses, 1 per 120 m²) | MR 7 ข้อ ๒, ๓ |
| R14 | Zone use, ย.10 | condo: no restriction. Office > 10,000 m² needs a road ≥ 12 m or ≤ 500 m from a station | Plan ข้อ ๑๗(๑๐) |

**Combination**: the open-space requirement = max(R2, R5, R12 if high-rise); the edge offset = max of the applicable setbacks per edge; the envelope = offset footprint ∩ R7 half-space; GFA ≤ FAR × plot. Label the binding rule each time.

## Data formats
- **Plot**: GeoJSON Polygon (lng/lat) from terra-draw on MapLibre; plus `roadEdgeIndex` and `roadWidthM`.
- **Zone table**: TS const keyed by zone code with `{far, osrPct, permeableShareOfOpen, clause}`; source of truth in `rules/`.
- **Envelope**: footprint polygons in metres per floor slice + the analytic plane (point and normal) for exact clipping in three.js.
- **3D site**: Google Photorealistic 3D Tiles (glTF/b3dm via Map Tiles API root `tiles.googleapis.com/v1/3dtiles/root.json`), streamed with `3d-tiles-renderer`; attribution required.
- **Fallback buildings**: Overture `buildings` GeoJSON clipped to ~600 m around the demo plot, `height` or `num_floors` × 3.2 m.

## Sample data
- **Demo plot**: an irregular plot (5–7 vertices, ~2,000–3,500 m²) on a soi off Sukhumvit or Phahonyothin near a BTS station, in an area expected to be ย.10. **Checked (DEC-026): the Soi Sukhumvit 3 demo lot is พ.5 on the 2013 land-use map.**
- **Reference shapes for tests**: R 40×50 rectangle; L-shape; a trapezoid with a short road edge; a 7-vertex concave plot; a sliver (fails the 12 m frontage).
- Licences: Google tiles under the Maps terms (attribution on screen); Overture ODbL/CDLA (attribution); OSM ODbL.

## Correctness checks
1. **Reference R** (40 × 50 m = 2,000 m², road 12 m on a 50 m edge, condo): max GFA = 16,000 m²; R2 open space ≥ 640 m²; R3 permeable ≥ 320 m²; R12 (if high-rise) ≥ 600 m²; R6 low-rise setback = 1.2 m; high-rise front offset = 6 m (R10 beats R6); R7 at d = 6 m → h ≤ 36 m; at d = 34 m (40 m depth minus the 6 m rear clearance) → h ≤ 92 m.
2. Road 8 m: R6 offset = 6 − 4 = 2 m; tower fails R9 with "road ≥ 10 m"; the low-rise passes. Road 25 m: R6 = 2 m.
3. Open-space binding switch: the low-rise (big floor plates) is bound by R5; the tower (≥ 23 m) is bound by R12; a design is bound by R2 only when GFA is huge relative to its plate.
4. **Floor areas add up**: Σ floor plates = GFA (to 1 m²); GFA / plot = FAR used ≤ allowed; parking area ⊂ GFA.
5. Every design floor plate ⊆ the envelope slice at that height (polygon containment, tolerance 1 cm).
6. Low-rise height < 23 m and its floors × floor-to-floor + ground ≤ 23 m; the tower is ≥ 23 m and satisfies R9–R12.
7. Invariants: shrinking the plot never increases GFA; widening the road never shrinks the envelope; no NaN; a self-intersecting polygon → a validation error, not geometry.
8. Concave plots: the offset footprint follows the real outline (area < the plot, no bounding-box shortcut); a collapsed offset → "no buildable area" with the binding rule named.
