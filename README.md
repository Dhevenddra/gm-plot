# Plot Feasibility: Bangkok, zones พ.5 and ย.10

**Live:** https://gm-plot-feasibility.vercel.app

This is a browser tool for a Bangkok developer weighing a plot. You draw a plot of any shape on a map, then choose which edge faces the road, the road width, the zone and the building type.

The tool then shows:
- **the rules that apply**: FAR, open space, setbacks and height, each with the clause it comes from;
- **the 3D allowed envelope**: it follows the real plot outline and sits on Google Photorealistic 3D Tiles of the real site;
- **two concept designs**: a low-rise block and a podium + stepped tower, each with a pass/fail checklist.

Everything updates as you drag a corner or move a slider. The demo opens on a real lot, an OpenStreetMap car park on Soi Sukhumvit 3 (3,880 m², 18 m road). On the 2013 plan map this lot is in zone พ.5 (commercial).

## Rules modelled

- **Zones of the Bangkok Comprehensive Plan B.E. 2556 (2013)**, still in force; the 4th revision is a draft:
  - **พ.5** (commercial, ข้อ ๒๒): FAR 10, open space 3% of the floor area;
  - **ย.10** (high-density residential, ข้อ ๑๗): FAR 8, open space 4% of the floor area;
  - both: permeable planted area ≥ 50% of the required open space.
  - The demo lot's zone was read off the official 2013 land-use map (see DEC-026).
- **MR 55 (B.E. 2543):**
  - road setback by road width (ข้อ ๔๑);
  - side and rear setbacks (ข้อ ๕๐);
  - the 2:1 height plane, h ≤ 2 × (road width + distance from the road) (ข้อ ๔๔);
  - open space ≥ 30% of the largest floor for residential (ข้อ ๓๓).
- **MR 33 (B.E. 2535):** applies once a building is **≥ 23 m high or ≥ 10,000 m²**. It requires:
  - a 10 m road with 12 m of frontage, or an 18 m road above 30,000 m²;
  - 6 m clearances;
  - FAR ≤ 10;
  - open space ≥ 30% of the plot.

**The two designs:**
- **Design A** is held below 23 m and 10,000 m², so it stays outside MR 33.
- **Design B** is sized by search to reach the FAR. It is held at 30,000 m² when the road is under 18 m.

Every decision behind these choices, with its reasoning, is in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # domain checks (vitest)
npm run build
```

The real-site 3D needs a Google Maps Platform key with the Map Tiles API enabled. Put it in `.env.local` as `VITE_GOOGLE_MAPS_KEY`. Without a key, the tool runs with a plain 3D ground. Lock the key to your own referrers: it is a browser key, so it is visible in the bundle.

## Where things live

| Path | What it does |
|---|---|
| `src/domain/rules.ts` | Zone and building rules → a `RuleSet`: max GFA, setbacks, the rule rows with their clauses |
| `src/domain/envelope.ts` | Stepped 3D envelope: setbacks, then the 2:1 plane slice per floor band |
| `src/domain/designs.ts` | Designs A and B (shrink-to-fit search), their checklists |
| `src/domain/geom.ts` | Polygon operations: Clipper2 booleans plus our own capsule offsets |
| `src/domain/analyze.ts` | One entry point: plot → rules, envelope, designs (runs in a Web Worker) |
| `src/domain/checks.test.ts` | Correctness checks against hand-worked reference plots |
| `src/scene/` | three.js stage (React Three Fiber): massing, envelope, Google tiles |
| `src/ui/` | Map editor (MapLibre + OpenFreeMap) and the panels |

Stack: Vite, React 19, TypeScript, Tailwind v4, three.js through React Three Fiber, zustand, MapLibre GL, clipper2-js and 3d-tiles-renderer. It is client-side only and hosted on Vercel.

## Limits (known and deliberate)

- **Two zones (พ.5, ย.10), picked by the user:** there is no automatic zone lookup, because the BMA GIS service is not reachable. FAR bonuses (Plan 2556 ข้อ ๕๓–๕๕) are not modelled.
- **Not modelled:**
  - parking (it counts in GFA but is not sized);
  - the office road condition of ข้อ ๑๗(๑๐);
  - corner plots;
  - the 2544 Bangkok building ordinance.
- **Road width** is typed in by the user. For the demo lot it is an estimate.
- **The site 3D and street level** are set around the demo site. A plot drawn far away is still computed correctly, but the 3D city stays at the demo site.
- **This is a feasibility sketch, not a permit check.**

The harness files (`CLAUDE.md`, `.claude/`, `docs/`) record how the tool was built in 48 hours with an AI pair: scope, research, decisions and timeline.
