# DECISIONS — append-only log

Every non-trivial call goes here. The assignment's rule is "make a call and write it down";
this file is where that happens, and it feeds the write-up and the live walkthrough.

**Format** (keep each entry under ~12 lines):

```
## DEC-NNN — Title
- When: T+hh:mm (Day HH:MM IST)
- Status: CONFIRMED (Dhevenddra decided) | MADE (Claude made the call; Dhevenddra can overrule) | REVISED (see DEC-NNN)
- Context: what forced the decision
- Options: A … / B … / C …
- Call: what we chose
- Why: the reasoning, in one or two lines
- Revisit if: what would change our mind
```

Never edit an old entry's call. If a decision changes, add a new entry and mark the old one
`REVISED (see DEC-NNN)`.

---

## DEC-000 — The harness was prepared before the clock started
- When: before start (Sat 12 Dec)
- Status: CONFIRMED
- Context: the assignment is 48 hours; setup time spent inside the window is time not spent building.
- Options: A) set everything up after starting / B) prepare the working harness beforehand, product work only after start
- Call: B. Before the clock: this repo's docs skeleton, Claude Code commands, skills, subagents, hooks, statusline, and design tokens. No product code, no domain work — the problem statement was not known.
- Why: it is how we work on every project; it keeps the 48 hours for the actual problem. We say so openly in the write-up.
- Revisit if: n/a

## DEC-001 — Stack: Vite + React + TS, react-three-fiber, Tailwind v4, Vercel
- When: before start
- Status: CONFIRMED
- Context: the result must run in a browser; the company works on drawings → 3D buildings, so a 3D-capable stack is likely to matter, but the task may also be 2D.
- Options: A) plain three.js / B) three.js through react-three-fiber + drei / C) Babylon.js
- Call: B, with React UI around the canvas, Tailwind v4 for UI, zustand for state, Vercel for hosting. Domain libraries (pdf.js, dxf-parser, web-ifc, earcut) only when the brief calls for them.
- Why: drei gives camera controls, edges, environments, HTML overlays and helpers out of the box, which is the fastest path to a polished 3D tool in 48 hours; React keeps the 2D UI equally fast.
- Revisit if: the brief is purely 2D or data-heavy (drop the 3D layer), or needs heavy custom rendering (drop to plain three.js inside the same app).

## DEC-002 — Design language: calm, light, ink-navy + Aqua Splash
- When: before start
- Status: CONFIRMED
- Context: we want the tool to look like a product, consistent with how we ship our own work.
- Options: A) default component-library look / B) our own minimal system
- Call: B. Light, airy surfaces with a faint aqua tint, ink-navy for text and primary actions, Pantone 14-4812 Aqua Splash (#85D0D1, the 2027 Colour of the Year) as the single accent. Large soft radii, frosted panels over the canvas, dot-matrix numerals for key figures. No orange, purple or neon gradients.
- Why: restraint reads as quality; one accent keeps focus on the content and the 3D model.
- Revisit if: the brief imposes a brand or a style.

## DEC-003 — Brief stored verbatim, minus three redactions
- When: T+00:44 (Sat 13:36 IST)
- Status: MADE
- Context: docs/BRIEF.md must be the server text verbatim, but it is committed, and the server response contained the access key twice (once inside the personal PDF URL) plus the candidate email.
- Options: A) paste everything / B) paste verbatim, redact key, PDF link and email
- Call: B. Three `[REDACTED]` markers point to `.claude/state/secrets.local.json`; nothing else changed.
- Why: hard rule 4, the key never enters the repo. The PDF URL is the key. The email is not secret, but it stays out of the public repo.
- Revisit if: n/a

## DEC-004 — Access key blacked out in shared transcripts
- When: T+00:44 (Sat 13:36 IST)
- Status: CONFIRMED
- Context: the brief requires the raw start-session transcript, shared by link; the server printed the key into it. The local raw copy (transcripts/, gitignored) holds it.
- Options: A) share untouched / B) black out only the key (and PDF URL) in the shared copy
- Call: B. The only edit to shared transcripts is masking the key; we say so above the links.
- Why: a public key lets anyone submit as the candidate; masking one string does not change the transcript's substance.
- Revisit if: n/a

## DEC-005 — Submit a solid v1 by Sun 13 Dec night, improve until the deadline
- When: T+00:44 (Sat 13:36 IST)
- Status: MADE
- Context: deadline is Mon 14 Dec 12:52 IST, a work day; resubmitting is allowed and the latest is read.
- Options: A) one submission near the deadline / B) v1 Sunday night, resubmit if improved Monday morning
- Call: B. All seven doc parts present in v1, even if some are thin.
- Why: removes the risk of a missed deadline on a work morning; costs nothing because resubmission is free.
- Revisit if: the build is badly behind on Sunday evening (then cut scope, not the date).

## DEC-006 — Zone: ย.10
- When: T+00:58 (Sat 13:50 IST) · Status: MADE
- Context: brief asks for one zone done properly; the candidates were ย.9, ย.10, พ.3 (all condo-unrestricted per 01-verification).
- Options: A) ย.9 (FAR 7) / B) ย.10 (FAR 8) / C) พ.3 (FAR 7, commercial)
- Call: B. Why: highest residential FAR, inner city next to the CBD and mass transit → dense real context and a condo-typical site; no zone-level condo road condition, so MR 33 is the visible gate.
- Revisit if: the demo site we like is not ย.10 on the official map.

## DEC-007 — No automatic zone lookup
- When: T+00:58 · Status: MADE
- Context: BMA GIS hosts do not resolve or reset the connection (01-verification (e)).
- Call: zone is fixed to ย.10 and labelled as such; the demo plot's zone is checked by hand against the official 2013 map.
- Why: a lookup we cannot reach is worse than an honest fixed zone. Revisit if: a reachable official layer turns up.

## DEC-008 — One road, user-marked edge and width
- When: T+00:58 · Status: MADE
- Context: setbacks (MR 55 cl. 41) and the height plane (cl. 44) need the road edge and its right-of-way width; OSM widths are unreliable.
- Call: the user picks one plot edge as the road frontage and types the right-of-way width; corner or two-road plots (cl. 45/46) are out of scope and stated.
- Why: keeps the plane exact and the input honest. Revisit if: time remains after polish.

## DEC-009 — Second building type: office
- When: T+00:58 · Status: MADE
- Options: A) office / B) hotel / C) none
- Call: A. Why: it visibly changes the rules (open space 10% vs 30% in MR 55 cl. 33 and MR 33 cl. 6, parking 1 per 60/120 m², office > 10,000 m² road condition in ย.10 ข้อ ๑๗(๑๐)). A hotel adds room-count rules without new geometry.

## DEC-010 — Two concept designs: low-rise ≤ 23 m and podium + tower
- When: T+00:58 · Status: MADE
- Context: 23 m is the high-rise line where MR 33 starts (≥ 10 m road, 6 m clearances, 30% plot open space).
- Call: A) a low-rise block just under 23 m (MR 55 only); B) a podium + tower (MR 33). Both auto-fit to the envelope and maximise GFA ≤ FAR.
- Why: the two designs sit on either side of the main legal fork, so the checklists differ for real reasons.

## DEC-011 — Parking counts in GFA
- When: T+00:58 · Status: MADE
- Context: plan FAR = all floors of all buildings; ข้อ ๕๔ exempts only extra public parking (01-verification (d)).
- Call: parking floors count in GFA. Sizing: MR 7 (condo 1 per unit if units ≥ 60 m², office 1 per 60 m² inner Bangkok) or 1 per 120 m² for large buildings, whichever is greater.
- Revisit if: a BMA ordinance text says otherwise.

## DEC-012 — Rule precedence: strictest wins, binding rule labelled
- When: T+00:58 · Status: MADE
- Call: for each quantity (setback per edge, open space, FAR, height) take the strictest applicable rule and show which clause binds.
- Why: that is how the layers combine legally, and the label is how the user sees why.

## DEC-013 — Height measurement
- When: T+00:58 · Status: MADE
- Call: ground to the roof slab; rooftop structures excluded (MR 55 cl. 44 para. 3, added by MR 68 of 2020). Floor-to-floor 3.2 m residential, 4.0 m office, ground floor 4.5 m (assumptions shown in the UI).

## DEC-014 — FAR bonus off by default
- When: T+00:58 · Status: MADE
- Context: bonuses (ข้อ ๕๒, ๕๕, ๕๖, cap +20% in ข้อ ๕๗) need commitments (affordable units, retention tanks, green certification).
- Call: base FAR only; a bonus toggle is a Could. Why: feasibility should not assume optional commitments.

## DEC-015 — Renderer: R3F + 3d-tiles-renderer with Google Photorealistic tiles
- When: T+00:58 · Status: MADE (Dhevenddra framed the options)
- Options: A) three.js/R3F + 3d-tiles-renderer, Google tiles, flattening plugin / B) CesiumJS with clipping polygons
- Call: A, with Overture/OSM extruded buildings as the fallback.
- Why: stays on the DEC-001 stack (one renderer, our own envelope geometry and clipping in three.js); the flattening plugin clears the existing mesh inside the plot. Cesium would add a second 3D engine and a heavier bundle.
- Revisit if: tiles performance or auth blocks us by the skeleton milestone.

## DEC-016 — Google Maps key in the client, referrer-restricted
- When: T+00:58 · Status: MADE
- Context: Map Tiles API for 3D tiles is called from the browser; a proxy would add latency and cost.
- Call: the key is a build-time env var (`.env.local`, gitignored; Vercel env), restricted in Google Cloud to our Vercel domains and localhost, and limited to the Map Tiles API. Never committed.
- Why: this is the intended use of a browser key; the restriction and the quota are the protection.

## DEC-017 — English UI with Thai clause names
- When: T+00:58 · Status: MADE
- Call: English labels; each rule shows its Thai source name and clause (e.g. "MR 55 ข้อ ๔๑"). Areas in m² with rai-ngan-wah alongside.
- Why: the reviewers read English; the Thai citation shows that the rules really come from the Thai documents.

## DEC-018 — Scope confirmed
- When: T+01:10 (Sat 14:02 IST) · Status: CONFIRMED
- Call: Dhevenddra confirmed docs/SCOPE.md as written; DEC-006…017 now stand as CONFIRMED. The demo site is Claude's pick (Sukhumvit soi near a BTS station), zone to be verified (SCOPE R2).

## DEC-019 — Geometry: own capsule offsets + Clipper2 booleans
- When: T+02:10 (Sat 15:02 IST) · Status: MADE
- Context: setbacks need exact per-edge distance offsets of any plot shape. `polygon-clipping` crashed ("Unable to find segment") on overlapping offsets; `clipper2-js` InflatePaths returned wrong shapes (a 2 m inset of a rectangle came back skewed; 6 m buffers came out as 3 m), found by exact-area tests.
- Call: build offsets ourselves as capsules (all points within d of an edge) and use only Clipper2's integer boolean ops (difference, intersection) at mm precision. Setback = distance to the boundary, so convex corners stay sharp and reflex corners round, which is what the law's "distance from the boundary" means.
- Why: correct by construction, robust, and ~30–60 ms for the full pipeline on the demo plot.
- Revisit if: profiles show the capsule unions are the bottleneck on very complex plots.

## DEC-020 — Design fitting: shrink-to-fit with a scan + bisection
- When: T+02:10 · Status: MADE
- Context: each design must maximise floor area while meeting FAR and the binding open-space rule; feasibility is not monotone (a large inset empties the plate).
- Call: A = low-rise floors (< 23 m) on the low-rise footprint, uniformly inset until open space and FAR pass. B = a 3-floor podium on the 6 m high-rise footprint + a tower plate (~35% of the plot, 350–1,400 m²), stacked until FAR, the height plane, or a 60% plate cut stops it. The smallest feasible inset is found by a 1 m scan, then bisection.
- Revisit if: a stepped tower (upper setbacks following the plane) is needed to reach full FAR on deep plots.

## DEC-021 — Google Photorealistic tiles: placement, street level, flattening
- When: T+03:05 (Sat 15:57 IST) · Status: CONFIRMED (Dhevenddra asked for the feature)
- Context: the brief wants the envelope on the real 3D site. DEC-014 chose 3d-tiles-renderer + Google tiles; this records how they are placed.
- Call: `ReorientationPlugin` at ORIGIN (its frame is X west / Z north), inside a group turned 180° so it matches ours (x east, −z north). Google heights are ellipsoidal, so street level (~28 m below the ellipsoid here, the geoid offset) is found by raycasting a 240 m grid and taking the 15th-percentile hit, then the tiles are shifted so the street is y = 0. `TileFlatteningPlugin` presses the plot (+2 m) flat so existing buildings don't poke through the proposal. Default LOD (Google's recommended settings); Draco decoder served from /draco. A "Real site / Plain" toggle keeps the studio view; with no key the plain view is used.
- Why: puts our massing on the true street level without a terrain service, and works for any plot the user draws.
- Revisit if: plots on slopes (Bangkok is flat) or the street-level heuristic misfires next to large podiums.

## DEC-022 — Demo plot: a real car park on Soi Sukhumvit 3
- When: T+03:30 (Sat 16:22 IST) · Status: CONFIRMED (Dhevenddra asked for a real lot)
- Context: the old demo plot sat at an arbitrary point; its road strip crossed an existing tower.
- Call: OpenStreetMap way 1458426117, a surface car park of 3,880 m² (7 sides) whose east edge runs 91 m along Soi Sukhumvit 3 (Nana Nuea), chosen by an Overpass search for open lots of 1,200–9,000 m² whose longest edge lies within 25 m of a named soi. ORIGIN moved to its centre. Road width 18 m: OSM tags the soi as 4 lanes, one-way, with separate sidewalks, and the lot edge is 9.5 m from the centreline (an estimate; the slider changes it). Geometry © OpenStreetMap contributors (ODbL).
- Why: a vacant lot shows the flattened site honestly, the frontage is long enough for MR 33 (≥ 12 m on a ≥ 10 m road) so both designs are in play, and the shape is irregular.
- Revisit if: the zone check (R2) puts this lot outside ย.10, in which case pick the next candidate or switch the zone.

## DEC-023 — Design B: stepped tower sized to reach the FAR
- When: T+04:00 (Sat 16:52 IST) · Status: CONFIRMED (Dhevenddra asked for it)
- Context: under DEC-020 the tower used a fixed plate (35% of the plot) and stopped when the height plane cut 40% of it, so B stalled at FAR 6.4–7.2 on deep plots.
- Call: (1) the podium is the largest inset of the 6 m high-rise footprint whose open space meets the requirement at full FAR (at FAR 8 the 4%-of-GFA rule asks for 32% of the plot, more than MR 33's 30%); (2) every tower floor is cut by the 2:1 plane at its top, so the tower steps back from the road as it rises, stopping at a sliver (< max(150 m², 20% of the base plate)), at 240 m or at the GFA target; (3) the tower plate is the slimmest (≥ 350 m² aim) that reaches the target within one floor, found by bisection on the inset; (4) on a road under 18 m the target is held at 30,000 m², since MR 33 ข้อ ๒ needs an 18 m road above that.
- Result: reference R reaches FAR 7.63 (12 m road) and 7.67 (16 m); the demo lot reaches 7.76; ~130 ms per full analysis.
- Revisit if: setting back the whole tower face (rather than slicing each floor) proves more buildable, or a residual partial top floor should count.

## DEC-024 — Tower polish and an off-main-thread analysis
- When: T+04:30 (Sat 17:22 IST) · Status: CONFIRMED (Dhevenddra asked to work the rough edges)
- Context: after DEC-023 the tower tapered to 200 m² slivers, left up to one plate (~0.8 FAR) unused, and a full analysis (~130–200 ms) ran on the main thread on every drag step.
- Call: (1) full tower plates must be ≥ max(300 m², 35% of the base plate); (2) the plate search now targets "within 150 m² of the GFA target", and if the FAR runs out part-way through a floor the remainder becomes a penthouse at the rear (cut parallel to the road, bisected to the exact area, ≥ 150 m²); (3) the analysis runs in a Web Worker — first result synchronous so the page never opens empty, later inputs coalesced so only the latest is computed, main-thread fallback if the worker fails; (4) the 3D envelope merges consecutive identical slices into one prism.
- Result: design B reaches FAR 7.94 (reference, 12 and 16 m roads) and 7.98 (demo lot, 18 m); drag long tasks fell from 11 to 2 under software WebGL.
- Revisit if: the remaining main-thread cost (three.js geometry + edge lines for ~30 floors) matters on real hardware; then build geometry in the worker too.

## DEC-025 — MR 33 applies by floor area too; design A stays outside it
- When: T+07:40 (Sat 20:30 IST) · Status: CONFIRMED (review finding; Dhevenddra said "fix now")
- Context: the fresh-context review found that MR 33 was triggered only by height (≥ 23 m). Our own domain notes say an extra-large building (≥ 10,000 m²) triggers it too. On the demo lot design A was 17,907 m² and passed on a 5 m road, which MR 33 forbids.
- Call: MR 33 now applies when height ≥ 23 m **or** GFA ≥ 10,000 m² (open space 30% of plot, road and clearance checks). Design A is the honest "outside MR 33" option: its shrink-to-fit search also requires GFA < 10,000 m², and it says so in a note when that holds it back. Its check row is now "Stays outside MR 33: < 23 m and < 10,000 m²". When a design can't be built, its checklist collapses to one "no buildable footprint" row (plus the road reason), instead of rows that say "met by the envelope" next to a red X.
- Also from the review: duplicate corners (a double-click while drawing) are dropped and the road edge is carried across; deleting corner 0 keeps the right road edge; the camera no longer jumps when the road width changes; the height label stays mounted (it threw `removeChild` when design B lost its floors); README added; repo public.
- Result: demo lot, 18 m road: A = 9,999 m², 6 floors, 20.5 m, passes; B unchanged (30,960 m², FAR 7.98). 28 checks pass.
- Revisit if: the office road condition (ย.10 ข้อ ๑๗(๑๐), office > 10,000 m²) or parking (MR 7) are modelled; both are listed as limits in the README.

## DEC-026 — The demo lot is พ.5, not ย.10; zone becomes a choice (พ.5 / ย.10)
- When: T+08:05–11:40 (Sat 12 Dec 20:58 → Sun 00:33 IST) · Status: CONFIRMED (Dhevenddra: "Check the zone against plan map. Fix it")
- Check: the BMA GIS services do not answer from here, so I used the official 2013 land-use map published as a georeferenced ArcGIS media layer (web map d364c7cb147c4e30b56899ef1ffc9b0b, "ผังเมืองรวมกรุงเทพมหานคร 2556 (ปัจจุบัน)", ~16 m per pixel). Georeferencing checked against BTS Nana, BTS Asok and Bumrungrad. The lot (south side of New Phetchaburi Rd at Soi Sukhumvit 3) is in the **red พ.5 (commercial) area**; the adjacent block is labelled พ.๕-๓, and a land listing 120 m away on Nana Nuea Rd states พ.5-3. The nearest brown ย. areas are north of the rail line (ย.9) and around Asok (ย.10). Exact sub-number of our block is not legible at this resolution; the rules are the same for all พ.5-x.
- Also checked: the 2013 plan is still in force (Dec 2026). The 4th revision is a draft (90-day hearing done; enactment expected 2027).
- Call: add zone **พ.5 (Plan 2556 ข้อ ๒๒): FAR 10, OSR 3%, permeable ≥ 50% of the open space; no condo road condition** (all from docs/research/01-verification.md, verified [P]). The brief asks the user to pick the zone, so zone is now a two-way choice, พ.5 / ย.10, and the sample lot opens on พ.5. ย.10 stays for comparison and for the reference tests.
- Result: demo lot, 18 m road, พ.5: max 38,860 m²; design B 38,865 m² ≈ FAR 10.00 at 97.3 m, passes (MR 33 FAR cap 10 also met); A held under 10,000 m². 32 checks pass.
- Revisit if: the official parcel-level map shows a different sub-zone with an extra condition (none in ข้อ ๒๒), or the 4th revision is enacted.
