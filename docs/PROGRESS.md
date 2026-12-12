# PROGRESS — one screen, overwritten each checkpoint

**Phase:** Vertical slice live (T+~2:15). Deadline Mon 14 Dec 12:52 IST.
**Live URL:** https://gm-plot-feasibility.vercel.app
**Repo:** github.com/Dhevenddra/gm-plot (private), main @ 212b1f5
**Receipt:** —

## Now
- Vertical slice works end to end on the live URL: draw/edit plot on map → pick road edge + width + type
  → rules with clauses → stepped 3D envelope → Design A (low-rise) and B (podium + tower) with checklists.
- 17 domain checks pass (vitest). DEC-019 (geometry) and DEC-020 (design fitting) logged.

## Next (each via /feature)
1. Real 3D site: Google Photorealistic tiles + flattening (VITE_GOOGLE_MAPS_KEY into Vercel env).
2. Design B reaching full FAR on deep plots (stepped tower following the plane).
3. Explain view (per-floor GFA, binding rule highlight), shareable URL state, parking.
4. Bundle split (2.4 MB main chunk), mobile layout.

## Risks
- Demo-site zone ย.10 unverified (R2) — labelled "assumed" in the UI.
- Bangkok ordinance B.E. 2544 not read.
