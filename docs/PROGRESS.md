# PROGRESS — one screen, overwritten each checkpoint

**Phase:** Real 3D site live (T+~3:10). Deadline Mon 14 Dec 12:52 IST.
**Live URL:** https://gm-plot-feasibility.vercel.app
**Repo:** github.com/Dhevenddra/gm-plot (private)
**Receipt:** —

## Done
- Vertical slice: map plot editor → rules with clauses → stepped envelope → designs A/B with checklists (17 checks).
- Google Photorealistic 3D tiles under the plot: placed at ORIGIN, street-level alignment, plot flattened,
  Real site / Plain toggle, attribution (DEC-021). Maps key in Vercel env (encrypted), referrer-restricted.
- Security: allowlist tightened (npm install / curl now ask), .env* and secrets reads denied.

## Next (each via /feature)
1. Move the demo plot onto a real lot that fronts a real soi (today its road strip crosses a tower); verify its zone (R2).
2. Design B to full FAR on deep plots (stepped tower following the plane).
3. Explain view, shareable URL state, parking; bundle split; mobile layout.

## Risks
- Demo-site zone ย.10 unverified (R2). Ordinance B.E. 2544 not read.
- Tiles cost: Google Map Tiles API billing; key restricted to the site + localhost.
