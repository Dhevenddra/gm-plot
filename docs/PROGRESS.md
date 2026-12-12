# PROGRESS: one screen, overwritten each checkpoint

**Now (T+11:42, Sun 13 Dec 00:34 IST):** product solid. The write-up outline is ready for Dhevenddra to write from. Next milestone: v1 submitted (due Sun 22:52 IST).
**Live URL:** https://gm-plot-feasibility.vercel.app
**Repo:** https://github.com/Dhevenddra/gm-plot (public, README)
**Receipt:** none yet

## Done
- Vertical slice: map plot editor, rules with clauses, stepped envelope, designs A/B with pass/fail checklists.
- Real site: Google Photorealistic 3D tiles, street level, plot flattened, Real site / Plain toggle (DEC-021).
- Demo plot is a real lot: OSM car park on Soi Sukhumvit 3, 3,880 m², 91 m frontage, 18 m road (DEC-022).
- Design B: stepped tower reaches the FAR; penthouse; analysis runs in a Web Worker (DEC-023, 024).
- Polish: hierarchy, phone bottom sheet, error and loading states, keyboard, cheaper 3D edges.
- Review (reviewer subagent) and its "fix now" set (DEC-025):
  - MR 33 now applies by floor area too, and design A is held under 10,000 m²;
  - fixed: the label crash, duplicate corners, the camera jump;
  - the not-built checklist shows one row instead of rows that can't be judged;
  - README added; repo made public.
- Zone (DEC-026): the official 2013 map shows the demo lot is พ.5 (FAR 10, OSR 3%), not ย.10.
  - Zone is now a user choice between พ.5 and ย.10.
  - Design B on the demo lot reaches FAR 9.99.
  - 32 checks pass.
- Write-up: `docs/writeup/OUTLINE.md` (facts only; ⚠ marks the parts Dhevenddra must fill).

## Next
1. Dhevenddra writes the doc from OUTLINE.md and prepares the transcript links (DEC-004 masking).
2. He supplies the résumé link and his other links, then `/submit` v1 (target Sun evening).
3. Optional:
   - coarse search while dragging (re-analysis 320–470 ms);
   - 2 m side setback for buildings up to 9 m;
   - the 3D origin follows a plot drawn far away;
   - bundle split.

## Risks
- Zone read off a ~16 m/px official map image; the sub-zone number isn't legible. The BMA ordinance B.E. 2544 has not been read.
- Not modelled: parking, the office road rule, corner plots. Listed in the README.
- Google Map Tiles API billing; the key is restricted to the site and localhost.
