# PROGRESS — one screen, overwritten each checkpoint

**Phase:** Review fixes live (T+~7:45). Next: zone check, assumptions panel, faster drag.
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
- Security: allowlist tightened (npm install / curl now ask), .env* and secrets reads denied.

## Next (each via /feature)
1. Verify the demo lot's zone (R2) against the Plan 2556 map.
2. Assumptions & limits section in the UI (parking, office road rule, floor heights) + DECs.
3. Coarse search while dragging (re-analysis 320–470 ms on the demo lot).
4. Low-rise 2 m side setback ≤ 9 m; origin follows far plots; bundle split.

## Risks
- Demo-site zone ย.10 unverified (R2). Ordinance B.E. 2544 not read.
- Tiles cost: Google Map Tiles API billing; key restricted to the site + localhost.
