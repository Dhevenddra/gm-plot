# PROGRESS — one screen, overwritten each checkpoint

**Phase:** Zone checked and fixed (T+~19:30). Next: assumptions panel, faster drag.
**Live URL:** https://gm-plot-feasibility.vercel.app
**Repo:** github.com/Dhevenddra/gm-plot (public, README)
**Receipt:** —

## Done
- Vertical slice: map plot editor → rules with clauses → stepped envelope → designs A/B with checklists (17 checks).
- Google Photorealistic 3D tiles under the plot: placed at ORIGIN, street-level alignment, plot flattened,
  Real site / Plain toggle, attribution (DEC-021). Maps key in Vercel env (encrypted), referrer-restricted.
- Demo plot is a real lot: OSM car park on Soi Sukhumvit 3, 3,880 m², 91 m frontage, 18 m road (DEC-022).
- Design B: stepped tower reaches FAR (7.6–7.8 of 8), held at 30,000 m² on roads < 18 m (DEC-023). 21 checks.
- Tower polish: no plates under 300 m², penthouse takes the remainder, B at FAR 7.94–7.98; analysis in a Web Worker (DEC-024).
- Polish: two-tone intro + hint, results lead with max GFA → A/B switch → selected design → rules; phone bottom sheet; error card with retry; 3D loading chip and tiles-failure fallback; keyboard edge stepping and radio groups; cheap outline edges (drag stalls 11 → 1).
- Review fixes (DEC-025): MR 33 by floor area (A held < 10,000 m²), removeChild crash, duplicate corners, corner-0 delete, camera jump, not-built checklist, README. 28 checks.
- Zone check (DEC-026): demo lot is พ.5 on the 2013 plan map (FAR 10, OSR 3%); zone is now a user choice พ.5 / ย.10; B reaches FAR 10.00. 32 checks.
- Security: allowlist tightened (npm install / curl now ask), .env* and secrets reads denied.

## Next (each via /feature)
1. Assumptions & limits section in the UI (parking, office road rule, floor heights) + DECs.
2. Coarse search while dragging (re-analysis 320–470 ms on the demo lot).
3. Low-rise 2 m side setback ≤ 9 m; origin follows far plots; bundle split.

## Risks
- Zone read off a ~16 m/pixel official map image; sub-zone number not legible. Ordinance B.E. 2544 not read.
- Tiles cost: Google Map Tiles API billing; key restricted to the site + localhost.
