# Domain dossier — Bangkok plot feasibility (pre-research, claude.ai session)

Prepared in a claude.ai planning session on Sat 12 Dec (T+00:10 → T+00:45), before any Claude
Code research. It is an **input to verify, not a source of truth**. Every rule is tagged:

- **[P]** read from a primary source (law text or government page) in this session
- **[S]** secondary source only (law firm, news, thesis, summary site)
- **[?]** unverified or conflicting — must be checked before it goes in code

## TL;DR
1. **The 2013 plan is the law.** The Bangkok Comprehensive Plan B.E. 2556 (2013) is still in
   force. The 4th revision is a draft (90-day public notice ran 10 Aug–9 Nov 2026, now at stage
   11 of 18, promulgation expected mid/late 2027). Use 2013 numbers; the draft is at most a
   "what changes if the draft passes" comparison. [S, consistent across 5 news sources]
2. **Four rule layers stack:** (a) city plan: FAR, OSR, permitted uses by size and road width;
   (b) Ministerial Regulation 55 (B.E. 2543): road setbacks, boundary distances, the 2:1 height
   plane, open space; (c) Ministerial Regulation 33 (B.E. 2535, amended by 42 and 50): extra
   rules once a building is high-rise (≥ 23 m) or extra-large (≥ 10,000 m²); (d) the Bangkok
   Building Control Ordinance B.E. 2544, which adds or tightens some rules inside Bangkok. [P/S]
3. **The 23 m line is the main design fork for a condo.** Under 23 m (≈ 8 storeys) it is an
   ordinary building (MR 55 only). At 23 m or more it becomes high-rise and MR 33 applies:
   road ≥ 10 m wide with ≥ 12 m frontage, 6 m clear from every boundary and road, a 6 m paved
   fire-truck road around the building, open space ≥ 30% of the **plot**, FAR ≤ 10. So the two
   concept designs almost choose themselves: a **low-rise 8-storey block** (works on a narrow
   soi) and a **high-rise tower** (needs a ≥ 10 m road, maximises FAR). [P]
4. **Open space has three different denominators**: city-plan OSR is % of **total floor
   area**; MR 55 cl. 33 is 30% of the **largest single floor**; MR 33 cl. 6 is 30% of the
   **plot** (high-rise residential). The binding one changes with the design, which is a
   correctness trap and a good checklist item. [P]
5. **Height plane (MR 55 cl. 44):** at any point, height ≤ 2 × the horizontal distance from
   that point, perpendicular, to the **far edge** of the nearest public road. It is a sloped
   plane rising away from the road, not a single number; it shapes the envelope. [P]
6. **Real site is achievable at high fidelity:** Google Photorealistic 3D Tiles (real textured
   mesh of Bangkok) can be streamed into three.js/R3F with `3d-tiles-renderer`, which also has a
   tile-flattening plugin to clear the existing buildings on our plot. Overture Maps / OSM give
   a clean extruded "white model" of neighbours as a key-free fallback. [P docs]
7. **Developers think in Thai land units:** 1 rai = 1,600 m², 1 ngan = 400 m², 1 sq wah = 4 m².
   Show plot area as rai-ngan-wah next to m². [common knowledge, verify display convention]

## 1. City plan (กฎกระทรวงให้ใช้บังคับผังเมืองรวมกรุงเทพมหานคร พ.ศ. 2556)
Royal Gazette vol. 130, part 41 ก, 16 May 2013 [P — BMA summary page header].

**FAR / OSR by zone** — decoded from the numeric rows of the BMA summary table
(webportal.bangkok.go.th …/06_cpd56.pdf). The Thai zone labels in that PDF are garbled by an
encoding error; the numbers are readable and the order matches the standard zone sequence. [P
numbers, ? label mapping — confirm against the gazette text before coding]

| Zone | Meaning | FAR | OSR (% of total floor area) |
|---|---|---|---|
| ย.1 | low-density residential | 1 | 40 |
| ย.2 | low-density residential | 1.5 | 20 |
| ย.3 | low-density residential | 2.5 | 12.5 |
| ย.4 | medium-density residential | 3 | 10 |
| ย.5 | medium-density residential | 4 | 7.5 |
| ย.6 | medium-density residential | 4.5 | 6.5 |
| ย.7 | medium-density residential | 5 | 6 |
| ย.8 | high-density residential | 6 | 5 |
| ย.9 | high-density residential | 7 | 4.5 |
| ย.10 | high-density residential | 8 | 4 |
| พ.1 | commercial | 5 | 6 |
| พ.2 | commercial | 6 | 5 |
| พ.3 | commercial | 7 | 4.5 |
| พ.4 | commercial | 8 | 4 |
| พ.5 | commercial (CBD) | 10 | 3 |

Still to read in the gazette text, for the chosen zone:
- the zone's own clause: which building types and sizes are **permitted or prohibited**, and
  the **road-width conditions** (e.g. residential buildings over 10,000 m² only on roads of a
  given width) [?]
- **permeable/planted area**: part of the OSR open space must be unpaved soil [? — reported as
  ≥ 50% in several summaries]
- **FAR bonus** clauses: up to +20% for affordable housing, public open space, rainwater
  retention, green building, parking near stations [S — Chula thesis lists 5 bonus types]
- whether **parking floor area counts in FAR** under the plan's definition of total floor area [?]

**Draft 4th revision** (NOT in force): rezones 24 areas; reported examples ย.8 FAR 4.5 / OSR
8.5%, ย.9 FAR 5 / OSR 8%, พ.5 FAR 7 / OSR 5.5% for specific rezoned areas [S — these numbers
apply to particular rezoned sub-areas; do not read them as new zone-wide values].

## 2. Ministerial Regulation 55 (B.E. 2543) — every building
Source read: hydrolaw.thaiwater.net copy of MR 55 (updated text). [P]

- **cl. 33, open space**: residential buildings ≥ 30% of the largest single floor area;
  commercial and other non-residential ≥ 10%. [P]
- **cl. 41, setback from the road**:
  - road < 6 m: building line ≥ 3 m from the road **centreline**;
  - road < 10 m, and the building is over 2 storeys or over 8 m (also row houses, shophouses,
    commercial buildings): ≥ 6 m from the **centreline**;
  - road 10–20 m: ≥ 1/10 of the road width from the road **boundary**;
  - road > 20 m: ≥ 2 m from the road **boundary**. [P — quoted phrase. ⚠ I first recalled
    6 m here; the text says 2 m. Re-check, and check whether the Bangkok ordinance is stricter.]
- **cl. 44, height plane**: height at any point ≤ 2 × horizontal distance from that point,
  perpendicular to the **opposite** boundary of the nearest public road. [P]
- **cl. 45–46**: special cases for plots between two roads of different widths and corner plots
  (with 60 m / 15 m length limits). [P summary — likely out of scope; write the call down]
- **cl. 48**: two buildings on the same land: 4 m apart if ≤ 9 m high, 6 m if 9–23 m. [P]
- **cl. 50**: walls with windows, doors, vents or balconies: ≥ 2 m from the boundary if the
  building is ≤ 9 m high, ≥ 3 m if 9–23 m. [P]
- **cl. 42**: waterway setbacks: 3 m (< 10 m wide), 6 m (≥ 10 m), 12 m (large water bodies).
  Bangkok has many khlongs, so a plot next to one needs this. [P]
- Corner plots: fences at a road corner (< 135°) need a ≥ 4 m corner splay (cl. 5). [P]

## 3. Ministerial Regulation 33 (B.E. 2535, amended by 42 and 50) — high-rise / extra-large
Source read: opsmoac.go.th copy (amended text). [P]

- **Definitions**: high-rise = height ≥ 23.00 m, measured ground → roof slab (for gable/hip
  roofs, to the top of the highest wall). Extra-large = ≥ 10,000 m² total floor area. [P]
- **cl. 2, road and frontage**: plot must front a public road with right-of-way ≥ 10 m for at
  least 12 m; if total floor area > 30,000 m², the road must be ≥ 18 m; access strip 12 m wide. [P]
- **cl. 3**: a paved fire-truck road ≥ 6 m wide, unobstructed, around the building. [P]
- **cl. 4**: building's outer edge ≥ 6 m from neighbouring boundaries and public roads. [P]
- **cl. 5**: FAR ≤ 10 (all buildings on the plot together). [P]
- **cl. 6**: open space ≥ 30% of the plot for residential (any residential part triggers it);
  10% for purely non-residential. [P]

## 4. Bangkok Building Control Ordinance B.E. 2544 [?]
Applies inside Bangkok on top of the MRs. Known so far: cl. 54 repeats the 2 m / 3 m
window-wall distances by floor (≤ 2nd floor or ≤ 9 m: 2 m; 3rd floor up or > 9 m: 3 m) [S].
To check: any stricter road setbacks, height limits in special areas, and how it treats roads
narrower than 10 m for tall buildings.

## 5. Condo-specific [?]
- **Parking**: minimums exist (Ministerial Regulation 7, amended by 41) and the plan may count
  or exclude parking floors from FAR. Exact Bangkok numbers for condominiums not confirmed here.
- **EIA**: condominiums above a unit or floor-area threshold need an EIA (commonly quoted as
  ≥ 80 units or ≥ 4,000 m²) — informational flag, not geometry. [?]
- **Typical assumptions to state openly**: floor-to-floor 3.0–3.2 m; net-to-gross efficiency
  ~70–75%; average unit 30–35 m² for city-fringe condos. [assumptions, not law]

## 6. Site data and 3D sources
| Source | What it gives | Key / cost | Notes |
|---|---|---|---|
| Google Photorealistic 3D Tiles (Map Tiles API) | Textured real mesh of Bangkok | API key + billing account. Enterprise SKU, 1K free calls/month listed; a root-tile request covers ≥ 3 h of tile requests | Attribution must be shown. Restrict the key to our domain. [P docs] |
| `3d-tiles-renderer` (NASA-AMMOS) | Streams 3D Tiles into three.js and R3F; GoogleCloudAuthPlugin, attribution overlay, **tile flattening plugin**, reorientation to a lat/lon origin | free, MIT | Flatten the Google mesh inside our plot outline so the concept sits on clean ground. [P docs] |
| Overture Maps buildings | Footprints merged from OSM, Microsoft, Google Open Buildings, Esri; height where known | free (ODbL) | Bake a GeoJSON for the area once (DuckDB / overturemaps CLI). [P docs] |
| OpenStreetMap (Overpass) | Buildings, `height` / `building:levels`, roads with names and sometimes `width` | free | Road widths are often missing; the user enters the width anyway. |
| Google Open Buildings 2.5D Temporal | Height raster (4 m effective) for SE Asia | free | Fills missing heights if needed. [P docs] |
| BMA GIS (cpudgiapp.bangkok.go.th ArcGIS REST, layer for building-control areas) | Official planning layers | free | Robots blocked my fetch; try the REST endpoint from Claude Code (`…/MapServer?f=json`). If the 2013 land-use layer is queryable, the zone can be **looked up from the drawn plot**. |
| Basemap for drawing | OpenFreeMap (OSM vector, no key) or satellite imagery | free / check terms | Drawing: MapLibre GL + terra-draw. |

## 7. Implications for the build
- **Inputs**: plot polygon drawn on a map; which edge(s) face the road; road width (m); zone
  (looked up if the BMA layer works, else chosen); building type (condo first; a second type
  only if cheap, e.g. office or hotel, since permissions differ).
- **Envelope algorithm**: per-edge inward offsets (road edge from cl. 41; other edges cl. 50, or
  6 m all round if high-rise) → buildable footprint polygon; intersect with the cl. 44 sloped
  plane from the road's far edge → envelope solid; cap total floor area by FAR (+ bonus if
  modelled) and footprint by the open-space rules. Recompute all of it on every edit.
- **Two designs**: A) ≤ 23 m low-rise block; B) high-rise tower (podium optional). Each with a
  pass/fail checklist naming the clause. B fails clearly when the road is < 10 m.
- **Numbers must reconcile on screen**: plot area, footprint, floors × plate = GFA, GFA / plot
  = FAR used, open space vs each of the three requirements.
- **Show sources in the UI**: each rule row links to its clause. That is how "rules are spread
  across Thai documents" becomes a feature.

## 8. Open risks
1. Zone label mapping for the FAR/OSR table (encoding) — confirm against the gazette.
2. MR 55 cl. 41 for roads > 20 m: 2 m per the text read; confirm, and check the BMA ordinance.
3. Chosen zone's permitted-use and road-width clause — not read yet.
4. Whether parking counts in FAR; condo parking minimums.
5. Google tiles: billing account and key needed today; check Bangkok coverage at our site.
6. BMA GIS layer: is the 2013 land-use layer public and queryable with CORS?

## 9. Note: public repos from other candidates
While searching, several public GitHub repos for this same assignment showed up in results
(zones ย.9 and ย.10). I did not open them and did not use them as sources. Keep it that way:
the brief judges our own research and calls. It does tell us the bar: other people are doing
the regulations, so the differences will be accuracy, a real site with real context, live
updates and finish.

## Sources
- Wikipedia, Bangkok Comprehensive Plan — status of the 3rd and 4th revisions: https://en.wikipedia.org/wiki/Bangkok_Comprehensive_Plan
- Nation Thailand, 4th revision petitions, stage 11 of 18 (Nov 2026): https://www.nationthailand.com/business/property/40073336
- Nation Thailand, fast-track to mid-2027: https://www.nationthailand.com/news/general/40062056
- BMA summary of 2013 land-use rules (FAR/OSR table): https://webportal.bangkok.go.th/public/user_files_editor/354/aboutcpud/2556/1/06_cpd56.pdf
- Thai Property Mentor, draft 4th revision rezoned areas: https://thaipropertymentor.com/archives/36461
- MR 55 (B.E. 2543), updated text: https://hydrolaw.thaiwater.net/กฎกระทรวง-ฉบับที่-55-พ-ศ-2543-ออ/
- MR 33 (B.E. 2535), amended text: https://www.opsmoac.go.th/nongkhai-dwl-files-411391791882
- Lorenz & Partners, construction conditions in Thailand (cl. 44 in English): https://www.lorenz-partners.com/conditions-construction-tha/
- Sanook checklist (BMA ordinance cl. 54): https://www.sanook.com/women/229021/
- Chula thesis on FAR bonus types (2013 plan): https://cuir.car.chula.ac.th/dspace/bitstream/123456789/52320/1/5773349125.pdf
- Google Photorealistic 3D Tiles docs: https://developers.google.com/maps/documentation/tile/3d-tiles
- Map Tiles API usage and billing: https://developers.google.com/maps/documentation/tile/usage-and-billing
- 3DTilesRendererJS (plugins, R3F, Google example): https://github.com/NASA-AMMOS/3DTilesRendererJS
- Overture Maps buildings guide: https://docs.overturemaps.org/guides/buildings
- Google Open Buildings 2.5D Temporal: https://sites.research.google/gr/open-buildings/temporal
- Open Government Data of Thailand, BMA planning layer entry: https://dev.data.go.th/en/dataset/bdctl_polygon
