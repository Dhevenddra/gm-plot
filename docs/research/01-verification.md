# 01 — Verification of the domain dossier (primary sources)

T+00:45 → T+00:55, Sat 12 Dec. Verifies `00-domain-dossier.md` open risks (a)–(e).
Method: the `researcher` subagent first tried web fetches and could not decode the gazette PDFs
(it upgraded nothing). The main session then downloaded the PDFs, extracted the Thai text with
PyMuPDF (`pdftotext` drops the Thai glyphs), and rendered one scanned regulation to images to read
it. Every **[P]** below was read in the original Thai text. Quotes are verbatim, clause numbers are
the law's own.

Tags: **[P]** primary text read · **[P-inf]** inferred from primary text · **[S]** secondary · **[?]** open.

## TL;DR
1. **FAR/OSR table is right** for all 15 ย./พ. zones [P]. ย.9 = FAR 7, OSR 4.5%; ย.10 = 8, 4%; พ.3 = 7, 4.5%.
2. **Condos are unrestricted by the city plan in ย.8–ย.10 and พ.3–พ.5**: those zone clauses carry
   no อาคารอยู่อาศัยรวม prohibition or road-width condition [P]. Restrictions exist only in ย.1–ย.7,
   พ.1, พ.2. So for our zone the binding road rule is **MR 33** (high-rise needs a ≥ 10 m road), not the plan.
3. **Permeable area = ≥ 50% of the required open space** (not of the plot) [P, in each zone clause].
4. **FAR bonuses: total cap +20%** (cl. 57) [P]. Relevant to a condo: affordable housing (cl. 52) and
   rainwater retention (cl. 55: 1 m³ per 50 m² of land → +5%, pro rata to +20%), green building (cl. 56).
   The open-space and public-parking bonuses (cl. 53, 54) are for **public buildings** only.
5. **Parking counts in FAR** [P-inf]: FAR = "all floors of all buildings"; cl. 54 exempts only *extra
   public* parking, which implies ordinary parking counts.
6. **MR 55 cl. 41, road > 20 m: 2 m from the road boundary** [P]. Dossier correct.
7. **Condo parking (MR 7)**: in the old Bangkok municipal area, 1 space per unit for condos with units
   ≥ 60 m²; elsewhere 1 per 2 units [P]. Smaller units fall under the large-building rule [P/?].
8. **BMA GIS is unreachable** from here: `cpudgi.bangkok.go.th` does not resolve; `bmagis.bangkok.go.th`
   resets the connection. No zone lookup from the browser. We pick the zone and digitise it ourselves.

## (a) City plan B.E. 2556 — FAR / OSR [P]
Source: กฎกระทรวงให้ใช้บังคับผังเมืองรวมกรุงเทพมหานคร พ.ศ. ๒๕๕๖, Royal Gazette 16 May 2013
(ASA copy, `mr56-bma.pdf`). Each zone clause (ข้อ ๘–๓๓) says
"(๑) มีอัตราส่วนพื้นที่อาคารรวมต่อพื้นที่ดินไม่เกิน X : ๑" and
"(๒) มีอัตราส่วนของที่ว่างต่อพื้นที่อาคารรวมไม่น้อยกว่าร้อยละ Y".

| Zone (clause) | Gazette density label | FAR | OSR % of GFA |
|---|---|---|---|
| ย.1 (ข้อ ๘) – ย.4 (ข้อ ๑๑) | หนาแน่นน้อย (low) | 1 / 1.5 / 2.5 / 3 | 40 / 20 / 12.5 / 10 |
| ย.5 (ข้อ ๑๒) – ย.7 (ข้อ ๑๔) | หนาแน่นปานกลาง (medium) | 4 / 4.5 / 5 | 7.5 / 6.5 / 6 |
| ย.8 (ข้อ ๑๕) – ย.10 (ข้อ ๑๗) | หนาแน่นมาก (high) | 6 / 7 / 8 | 5 / 4.5 / 4 |
| พ.1 – พ.5 (ข้อ ๑๘–๒๒) | พาณิชยกรรม | 5 / 6 / 7 / 8 / 10 | 6 / 5 / 4.5 / 4 / 3 |

- OSR open space must also be ≥ the building-control minimum: "แต่อัตราส่วนของที่ว่างต้องไม่ต่ํากว่าเกณฑ์
  ขั้นต่ําของที่ว่างอันปราศจากสิ่งปกคลุมตามกฎหมายว่าด้วยการควบคุมอาคาร" → the checklist takes the max of
  OSR × GFA, MR 55 cl. 33, and MR 33 cl. 6.
- Definitions: FAR = "อัตราส่วนพื้นที่อาคารรวมทุกชั้นของอาคารทุกหลังต่อพื้นที่ดินที่ใช้เป็นที่ตั้งอาคาร";
  OSR = "ที่ว่างอันปราศจากสิ่งปกคลุม … ต่อพื้นที่อาคารรวมทุกชั้นของอาคารทุกหลัง".
- Subdivision clause: FAR/OSR apply to the original parcel in total even after subdivision (each zone clause).
- Zone intents: ย.9 = inner city within mass-transit service; ย.10 = inner city next to the CBD and
  within mass-transit service; พ.3 = city commercial centre.

**FAR bonuses (ข้อ ๕๑–๕๗) [P]:**
| Clause | Trigger | Bonus | Applies to condo? |
|---|---|---|---|
| ๕๒ | below-market / low-income housing in the project | ≤ +20%, added GFA ≤ 4 × that housing area | yes |
| ๕๓ | public open space on the plot, zones ย.8–ย.10, พ.2–พ.5 | ≤ +20%, ≤ 5 × the open area | **no** — "อาคารสาธารณะ" only |
| ๕๔ | extra public parking within 500 m of listed stations | ≤ +20%, ≤ 30 m² per space; that parking exempt from FAR/OSR | **no** — public buildings |
| ๕๕ | rainwater retention ≥ 1 m³ per 50 m² of land | +5%, pro rata, ≤ +20% | yes |
| ๕๖ | certified green building, levels 1–4 | +5 / 10 / 15 / 20% | yes |
| ๕๗ | **all bonuses combined** | **≤ +20%** | — |

## (b) Permitted use, road width, permeable area [P]
- **ย.9 (ข้อ ๑๖), ย.10 (ข้อ ๑๗), พ.3 (ข้อ ๒๐)**: the prohibited-use lists (29 items in ย.9) do not
  mention อาคารอยู่อาศัยรวม at all. Road-width conditions there apply to hotels > 80 rooms (≥ 12 m or
  ≤ 500 m from a station), commerce > 5,000 m² (≥ 12 m / ≥ 16 m), offices > 10,000 m² (ย.9 ≥ 16 m; ย.10 ≥ 12 m), etc.
- Condo limits by zone (grep of "อาคารอยู่อาศัยรวม"): ย.1 prohibited (with exceptions); ย.2 ≤ 1,000 m²
  allowed; ย.3 > 1,000 m² restricted; ย.4 > 2,000 m²; ย.5–ย.7 > 10,000 m²; พ.1, พ.2 > 5,000 m²;
  **none in ย.8–ย.10, พ.3–พ.5**.
- ข้อ ๓๖ (road table for *exempted* uses): ≥ 10 m road needs a frontage of ≥ 12 m and continuity to another
  road ≥ 8 m, parcel within 200 m; ≥ 12 m → ≥ 12 m frontage, ≥ 8 m, 200 m; ≥ 16 m → 16 m, ≥ 12 m, 300 m;
  ≥ 30 m → 30 m, ≥ 16 m, 500 m. Station distance measured from the platform edge (ข้อ ๓๗).
- **Permeable area**: "และให้มีพื้นที่น้ําซึมผ่านได้เพื่อปลูกต้นไม้ไม่น้อยกว่าร้อยละห้าสิบของพื้นที่ว่าง"
  — ≥ 50% of the open space required by the OSR clause.

## (c) Ministerial Regulation 55 (B.E. 2543) [P]
Source: ASA consolidated text, amended to MR 68 (B.E. 2563), `mr43-55-upd68.pdf`.
- **cl. 33**: residential and อาคารอยู่อาศัยรวม: open space ≥ "30 ใน 100 ส่วนของพื้นที่ชั้นใดชั้นหนึ่งที่มากที่สุด"; non-residential 10%.
- **cl. 41**: road < 6 m → ≥ 3 m from the **centreline** (all buildings). Buildings > 2 storeys or > 8 m:
  (1) road < 10 m → ≥ 6 m from the **centreline**; (2) 10–20 m → ≥ 1/10 of the width from the **road boundary**;
  (3) "ถ้าถนนสาธารณะนั้นมีความกว้างเกิน 20 เมตรขึ้นไป ให้ร่นแนวอาคารห่างจากเขตถนนสาธารณะอย่างน้อย 2 เมตร".
- **cl. 44**: "ความสูงของอาคารไม่ว่าจากจุดหนึ่งจุดใด ต้องไม่เกินสองเท่าของระยะราบ วัดจากจุดนั้นไปตั้งฉากกับแนวเขต
  ด้านตรงข้ามของถนนสาธารณะที่อยู่ใกล้อาคารนั้นที่สุด". Height is measured from road or ground level to the
  highest part. Para. 3 (added by MR 68, 2020): **rooftop structures are not counted** in the height.
- **cl. 45/46**: two roads within 60 m, or a corner plot with two roads of different widths → the plane is
  measured from the **wider** road; corner-plot length along the narrower road ≤ 60 m.
- **cl. 50**: walls with openings or balconies: ≥ 2 m from the boundary if the building is ≤ 9 m; ≥ 3 m if
  9 m to < 23 m. Blank walls may be closer (≥ 0.5 m, or on the line with the neighbour's consent if ≤ 15 m high).
- **Bangkok Building Control Ordinance B.E. 2544: NOT READ** [?]. Whether it is stricter on the road setback is still open.

## (d) Parking [P / P-inf]
- FAR includes parking: see TL;DR 5 [P-inf]. **Call needed**: we count parking floors in GFA, unless placed below ground? The plan's
  definition does not exempt basements either, so we count all parking.
- **MR 7 (B.E. 2517, ASA text amended to MR 64)**, ข้อ ๒(๓): parking is required for "อาคารชุดที่มีพื้นที่แต่ละครอบครัว
  ตั้งแต่ 60 ตารางเมตรขึ้นไป". ข้อ ๓(๑)(ค), in the old Bangkok municipal area: "อาคารชุด ให้มีที่จอดรถยนต์ไม่น้อยกว่า
  1 คันต่อ 1 ครอบครัว"; outside it (ข้อ ๓(๒)(ค)): 1 per 2 units. Large buildings (ข้อ ๒(๗)): the sum of uses, or
  1 per 120 m² of floor area, whichever is greater [P, the large-building definition itself not re-read].
- Units < 60 m² in a large building: covered by the 1 per 120 m² large-building rule [P-inf]. Whether the BMA ordinance adds more: [?].

## (e) BMA GIS [P — probed with curl from this machine]
- `https://cpudgi.bangkok.go.th/...` → DNS: could not resolve host.
- `https://bmagis.bangkok.go.th/arcgis|server/rest/services` → connection reset (possibly geo-blocked outside Thailand).
- No layer IDs, fields or CORS headers obtained. **Do not depend on it in the browser.**

## MR 33 (B.E. 2535) check [P — scanned gazette, vol. 109 part 11, 17 Feb 2535, pp. 7–8, original text]
- **ข้อ ๒**: plot of a high-rise or extra-large building with GFA ≤ 30,000 m²: one side ≥ 12.00 m on a public road
  ≥ 10.00 m wide, continuously ≥ 10 m until it joins another road ≥ 10 m. GFA > 30,000 m²: ≥ 12 m frontage on a road
  ≥ 18.00 m, continuously ≥ 18 m for at least half its length or ≥ 500 m.
- **ข้อ ๓**: "ถนนหรือที่ว่างปราศจากสิ่งปกคลุมโดยรอบอาคารกว้างไม่น้อยกว่า ๖.๐๐ เมตร และรถดับเพลิงสามารถเข้าออกได้โดยสะดวก"
  — a road **or** open space, not necessarily paved.
- **ข้อ ๔**: floors or walls ≥ 6.00 m from other people's land and from public roads.
- **ข้อ ๕**: FAR of all buildings on the plot ≤ 10 : 1.
- **ข้อ ๖**: residential: open space ≥ 30% **of the plot**; non-residential 10% (30% if partly residential).
- Not re-read: the 23 m / 10,000 m² definitions (Building Control Act s.4) and the MR 42/50 amendments [S].

## Dossier corrections
- **Wrong**: ย.4 is "low density" in the gazette, not medium (the density label only; the numbers are right).
- **Wrong**: MR 33 cl. 3 is "a road or open space ≥ 6 m" with fire access, not necessarily a paved road.
- **Missing**: there is no condo/road condition in ย.8–ย.10 and พ.3–พ.5; the dossier expected one.
- **Missing**: the permeable rule's denominator (50% of the required open space); the +20% combined bonus cap;
  the bonuses that apply only to public buildings (cl. 53/54).
- **Missing**: MR 55 cl. 44 para. 3 (rooftop structures excluded from the height, MR 68 of 2020).
- **Missing**: cl. 41 measures from the road **centreline** below 10 m and from the **boundary** at 10 m and above
  (the dossier had it; the envelope code must use it).
- **Missing**: MR 7 condo parking (1 per unit inner Bangkok, units ≥ 60 m²).
- **Confirmed**: the FAR/OSR table, cl. 41 at 2 m for roads > 20 m, cl. 44 wording, cl. 50, and MR 33 cl. 2 (incl. the 30,000 m² / 18 m tier), 4, 5, 6.
- **Researcher note (subagent pass)** claimed "> 2,000 m² residential needs a 10 m road" — true for ย.4 only, not for our zones.

## Implications for the build
- **Zone data (code it as a table with the clause references)**: ย.9 {FAR 7, OSR 4.5%}, ย.10 {8, 4%}, พ.3 {7, 4.5%},
  permeable = 0.5 × required open space, bonus cap 1.2 × FAR.
- **Envelope**: road edge offset = cl. 41 (centreline below 10 m, so the offset from the plot edge is
  6 − w/2; at 10–20 m → w/10; > 20 m → 2 m); other edges = cl. 50 (2 m / 3 m by height), or 6 m all round if
  ≥ 23 m (MR 33 cl. 4); a 2:1 plane from the far side of the road (cl. 44); height capped by FAR.
- **Open-space check = max of three**: OSR × GFA (plan), 30% × largest floor (MR 55 cl. 33), 30% × plot (MR 33 cl. 6, if high-rise).
- **High-rise gate**: road ≥ 10 m and frontage ≥ 12 m, else the tower design fails with a reason; GFA > 30,000 m² → road ≥ 18 m.
- **Parking**: count it in GFA; 1 space per unit (units ≥ 60 m²), or 1 per 120 m² for large buildings → this drives podium size.

## Open risks
1. Bangkok Building Control Ordinance B.E. 2544 not read (could tighten setbacks or parking).
2. Large-building definition and the MR 42/50 amendments to MR 33 not re-read.
3. Zone boundary polygons: the BMA GIS is unreachable; we need another source or to trace the official map.
4. Old-municipal-area boundary for MR 7 (1 vs ½ space per unit): assume inner zones are inside it.

## Sources
- City plan B.E. 2556, gazette text (ASA copy): https://download.asa.or.th/03media/04law/cpa/mr56-bma.pdf
- MR 55 consolidated to MR 68: https://download.asa.or.th/03media/04law/cba/mr/mr43-55-upd68.pdf
- MR 33, Royal Gazette scan: https://download.asa.or.th/03media/04law/cba/mr/mr35-33.pdf
- MR 7 consolidated to MR 64: https://download.asa.or.th/03media/04law/cba/mr/mr17-07-upd64.pdf
- Local extracted text (not committed): scratchpad `gazette/*.mu.txt`, `mr55.txt`, `mr07.txt`.
