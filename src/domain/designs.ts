/**
 * Two concept designs fitted to the envelope (DEC-010):
 *  A — low-rise block just under 23 m (MR 55 only)
 *  B — podium + tower (MR 33)
 * Each maximises floor area within FAR and the open-space rules, then gets a pass/fail checklist.
 */
import { clipHalfPlane, inset, inwardNormal, multiArea, type MultiPolygon, type Ring } from './geom'
import { planeSlice, type Envelope } from './envelope'
import { EXTRA_LARGE_M2, HIGH_RISE_M, fmt, int, type RuleSet } from './rules'

export interface Floor {
  z0: number
  z1: number
  poly: MultiPolygon
  area: number
  kind: 'ground' | 'podium' | 'tower' | 'typical' | 'penthouse'
}

export interface CheckItem {
  id: string
  label: string
  clause: string
  required: string
  actual: string
  pass: boolean
}

export interface Design {
  id: 'A' | 'B'
  name: string
  summary: string
  floors: Floor[]
  gfa: number
  height: number
  farUsed: number
  covered: number
  open: number
  openRequired: number
  openBinding: string
  permeableRequired: number
  checklist: CheckItem[]
  pass: boolean
  note?: string
}

export interface DesignInput {
  ring: Ring
  roadEdge: number
  roadWidthM: number
  frontageM: number
  plotArea: number
  rules: RuleSet
  envelope: Envelope
}

interface OpenReq { value: number; binding: string }

function openRequirement(i: DesignInput, gfa: number, largestFloor: number, highRise: boolean): OpenReq {
  const { rules, plotArea } = i
  const cands: OpenReq[] = [
    { value: (rules.zone.osrPct / 100) * gfa, binding: `${rules.zone.osrPct}% of floor area (${rules.zone.clause}(๒))` },
    { value: rules.type.openShareOfLargestFloor * largestFloor, binding: `${rules.type.openShareOfLargestFloor * 100}% of the largest floor (MR 55 ข้อ ๓๓)` },
  ]
  if (highRise) cands.push({ value: rules.type.openShareOfPlotHighRise * plotArea, binding: `${rules.type.openShareOfPlotHighRise * 100}% of the plot (MR 33 ข้อ ๖)` })
  return cands.reduce((a, b) => (b.value > a.value ? b : a))
}

const floorTop = (k: number, ground: number, ftf: number) => ground + k * ftf

/**
 * Smallest t in [lo, hi] with feasible(t). Feasibility is not monotone at the far end (a large inset
 * empties the plate), so scan coarsely for the first feasible step, then bisect the step before it.
 */
function searchMin(feasible: (t: number) => boolean, lo = 0, hi = 40, iters = 12, step = 1): number | null {
  if (feasible(lo)) return lo
  let prev = lo
  for (let t = lo + step; t <= hi + 1e-9; t += step) {
    if (feasible(t)) {
      let a = prev, b = t
      for (let k = 0; k < iters; k++) {
        const mid = (a + b) / 2
        if (feasible(mid)) b = mid
        else a = mid
      }
      return b
    }
    prev = t
  }
  return null
}

// ---------- Design A: low-rise ----------
function buildLowRise(i: DesignInput, t: number): Floor[] {
  const { rules, ring, roadEdge, roadWidthM, envelope } = i
  const { groundFloorM: g, floorToFloorM: f } = rules.type
  const base = inset(envelope.lowFootprint, t)
  const floors: Floor[] = []
  for (let k = 0; ; k++) {
    const z1 = floorTop(k, g, f)
    if (z1 >= HIGH_RISE_M) break
    const z0 = k === 0 ? 0 : floorTop(k - 1, g, f)
    const poly = planeSlice(base, ring, roadEdge, roadWidthM, z1)
    const area = multiArea(poly)
    if (area < 30) break
    floors.push({ z0, z1, poly, area, kind: k === 0 ? 'ground' : 'typical' })
  }
  return floors
}

export function designLowRise(i: DesignInput): Design {
  const { plotArea, rules } = i
  const evalAt = (t: number) => {
    const floors = buildLowRise(i, t)
    const gfa = floors.reduce((s, fl) => s + fl.area, 0)
    const largest = floors.reduce((m, fl) => Math.max(m, fl.area), 0)
    const covered = floors[0]?.area ?? 0
    const req = openRequirement(i, gfa, largest, false)
    const fits = floors.length > 0 && plotArea - covered >= req.value && gfa <= rules.maxGfa
    // stay outside MR 33: below 23 m (by construction) and below 10,000 m² (อาคารขนาดใหญ่พิเศษ)
    return { floors, gfa, covered, req, fits, ok: fits && gfa < EXTRA_LARGE_M2 - 1 }
  }
  const tFit = searchMin((x) => evalAt(x).fits)
  const t = searchMin((x) => evalAt(x).ok)
  const r = evalAt(t ?? 0)
  const held = t !== null && tFit !== null && evalAt(tFit).gfa >= EXTRA_LARGE_M2 - 1
  return finish(i, 'A', 'Low-rise block', r.floors, r.req, false,
    t === null ? 'No low-rise footprint satisfies the open-space and FAR rules on this plot.'
      : held ? `Held below ${int(EXTRA_LARGE_M2)} m²: at that size MR 33 applies even under 23 m (wider road, 6 m clearances, 30% open plot).` : undefined)
}

// ---------- Design B: podium + stepped tower (DEC-020, DEC-023) ----------
const PODIUM_FLOORS = 3
/** Smallest full tower plate we would build (m²); also never below 35% of the tower's base plate. */
const MIN_TOWER_PLATE = 300
/** Smallest partial top floor (penthouse) worth building (m²). */
const MIN_PENTHOUSE = 150
/** Slimmest tower plate we aim for (m²) before widening it to reach the FAR. */
const SLIM_TOWER_PLATE = 350
/** MR 33 ข้อ ๒: above 30,000 m² the road must be ≥ 18 m wide (≥ 10 m below that). */
const MR33_BIG_GFA = 30_000

/** The floor area the tower aims for: the FAR limit, held at 30,000 m² when the road is under 18 m. */
const gfaTarget = (i: DesignInput) => (i.roadWidthM < 18 ? Math.min(i.rules.maxGfa, MR33_BIG_GFA) : i.rules.maxGfa)

/**
 * Podium on the high-rise footprint inset by tp; tower on it inset by ti. Every floor is cut by
 * the height plane at its top, so the tower steps back from the road as it rises. It stops at an
 * unbuildable sliver, at the FAR limit (no floor may overshoot it), or at 240 m.
 */
function buildTower(i: DesignInput, tp: number, ti: number): Floor[] {
  const { rules, ring, roadEdge, roadWidthM, envelope } = i
  const cap = gfaTarget(i)
  const { groundFloorM: g, floorToFloorM: f } = rules.type
  const podiumBase = inset(envelope.highFootprint, tp)
  const towerBase = inset(envelope.highFootprint, Math.max(tp, ti))
  const minPlate = Math.max(MIN_TOWER_PLATE, 0.35 * multiArea(towerBase))
  const floors: Floor[] = []
  let gfa = 0
  for (let k = 0; ; k++) {
    const z1 = floorTop(k, g, f)
    const z0 = k === 0 ? 0 : floorTop(k - 1, g, f)
    const isPodium = k < PODIUM_FLOORS
    const poly = planeSlice(isPodium ? podiumBase : towerBase, ring, roadEdge, roadWidthM, z1)
    const area = multiArea(poly)
    if (area < 30 || (!isPodium && area < minPlate)) break
    if (z1 > 240) break
    if (gfa + area > cap) {
      // the FAR runs out part-way through this floor: build the remainder as a penthouse at the rear
      const rest = cap - gfa
      if (!isPodium && rest >= MIN_PENTHOUSE) {
        const ph = rearPortion(poly, ring, roadEdge, rest)
        if (ph) floors.push({ z0, z1, poly: ph.poly, area: ph.area, kind: 'penthouse' })
      }
      break
    }
    floors.push({ z0, z1, poly, area, kind: k === 0 ? 'ground' : isPodium ? 'podium' : 'tower' })
    gfa += area
  }
  return floors
}

/** The part of `poly` farthest from the road with area just under `target` (cut parallel to the road). */
function rearPortion(poly: MultiPolygon, ring: Ring, roadEdge: number, target: number): { poly: MultiPolygon; area: number } | null {
  const o = ring[roadEdge]
  const n = inwardNormal(ring, roadEdge)
  let lo = 0, hi = 0
  for (const pg of poly) for (const r of pg) for (const [x, y] of r) hi = Math.max(hi, (x - o[0]) * n[0] + (y - o[1]) * n[1])
  // area(c) falls as the cut c moves away from the road; find the smallest c with area ≤ target
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2
    if (multiArea(clipHalfPlane(poly, o, n, mid)) > target) lo = mid
    else hi = mid
  }
  const out = clipHalfPlane(poly, o, n, hi)
  const area = multiArea(out)
  return area >= MIN_PENTHOUSE ? { poly: out, area } : null
}

const sumArea = (fl: Floor[]) => fl.reduce((s, x) => s + x.area, 0)

export function designTower(i: DesignInput): Design {
  const { plotArea, rules, envelope } = i
  const name = 'Podium + tower'
  if (!rules.highRiseAllowed || !envelope.highFootprint.length) {
    // Still show what a tower would look like, but it fails the MR 33 gate.
    const r = finish(i, 'B', name, [], { value: 0, binding: '' }, true,
      rules.highRiseReasons.length ? `High-rise not allowed: ${rules.highRiseReasons.join('; ')}.` : 'No buildable area after the 6 m high-rise clearances.')
    return r
  }
  const high = envelope.highFootprint

  // 1. Podium: the largest one whose open space meets the requirement at full FAR
  //    (worst case: at FAR 8 the 4%-of-GFA rule asks for 32% of the plot).
  const podiumOk = (tp: number) => {
    const covered = multiArea(inset(high, tp))
    if (covered <= 0) return false
    return plotArea - covered >= openRequirement(i, rules.maxGfa, covered, true).value
  }
  const tp = searchMin(podiumOk, 0, 40, 14)
  if (tp === null) {
    return finish(i, 'B', name, buildTower(i, 0, 0), { value: 0, binding: '' }, true, 'No podium footprint satisfies the open-space rules.')
  }

  const target = gfaTarget(i)
  // 2. Tower: the slimmest plate (largest inset) whose stepped tower (+ penthouse) lands within 150 m² of the target.
  const reachesFar = (ti: number) => {
    const fl = buildTower(i, tp, ti)
    return sumArea(fl) >= target - MIN_PENTHOUSE
  }
  const slimInset = searchMin((s) => multiArea(inset(high, s)) <= SLIM_TOWER_PLATE, tp, 40, 14) ?? tp
  // GFA grows as the plate widens (smaller inset), so bisect for the largest inset that still reaches.
  let ti = tp // widest tower if nothing slimmer gets there
  if (reachesFar(slimInset)) ti = slimInset
  else if (reachesFar(tp)) {
    let lo = tp, hi = slimInset
    for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2; if (reachesFar(mid)) lo = mid; else hi = mid }
    ti = lo
  }
  const floors = buildTower(i, tp, ti)
  const gfa = sumArea(floors)
  const req = openRequirement(i, gfa, floors.reduce((m, x) => Math.max(m, x.area), 0), true)
  const short = gfa < target - MIN_PENTHOUSE
  const held = target < rules.maxGfa
  return finish(i, 'B', name, floors, req, true,
    short ? 'The height plane and the 6 m clearances stop the tower short of the full FAR on this plot.'
      : held ? `Held at ${int(MR33_BIG_GFA)} m²: above that MR 33 ข้อ ๒ needs a road of 18 m or more.` : undefined)
}

// ---------- shared: metrics + checklist ----------
function finish(i: DesignInput, id: 'A' | 'B', name: string, floors: Floor[], req: OpenReq, tower: boolean, note?: string): Design {
  const { plotArea, rules, roadWidthM, frontageM } = i
  const gfa = floors.reduce((s, f) => s + f.area, 0)
  const height = floors.length ? floors[floors.length - 1].z1 : 0
  const covered = floors[0]?.area ?? 0
  const open = plotArea - covered
  const largest = floors.reduce((m, f) => Math.max(m, f.area), 0)
  // MR 33 applies to a high-rise (≥ 23 m) or an extra-large building (≥ 10,000 m²)
  const mr33 = height >= HIGH_RISE_M || gfa >= EXTRA_LARGE_M2
  const fullReq = floors.length ? openRequirement(i, gfa, largest, mr33 || tower) : req
  const built = floors.length > 0
  const byEnvelope = built ? 'met by the envelope' : 'not built'
  const osrOpen = (rules.zone.osrPct / 100) * gfa
  const permeableRequired = rules.zone.permeableShareOfOpen * osrOpen
  const farUsed = gfa / plotArea

  const c: CheckItem[] = [
    { id: 'far', label: 'Floor area within FAR', clause: `${rules.zone.clause}(๑)`, required: `≤ ${int(rules.maxGfa)} m²`, actual: `${int(gfa)} m² (FAR ${farUsed.toFixed(2)})`, pass: gfa <= rules.maxGfa + 0.5 },
    { id: 'open', label: 'Open space', clause: fullReq.binding, required: `≥ ${int(fullReq.value)} m²`, actual: `${int(open)} m²`, pass: floors.length > 0 && open + 0.5 >= fullReq.value },
    { id: 'perm', label: 'Permeable planted area', clause: `${rules.zone.clause}(๒)`, required: `≥ ${int(permeableRequired)} m²`, actual: `${int(open)} m² open available`, pass: open >= permeableRequired },
    { id: 'road', label: 'Road setback', clause: tower ? 'MR 33 ข้อ ๔' : 'MR 55 ข้อ ๔๑', required: `≥ ${fmt(tower ? rules.road.highRise : rules.road.lowRise)} m`, actual: byEnvelope, pass: built },
    { id: 'side', label: tower ? 'Clearance from boundaries' : 'Side and rear setback', clause: tower ? 'MR 33 ข้อ ๔' : 'MR 55 ข้อ ๕๐', required: `≥ ${tower ? 6 : 3} m`, actual: byEnvelope, pass: built },
    { id: 'plane', label: '2:1 height plane', clause: 'MR 55 ข้อ ๔๔', required: `h ≤ 2 × (${fmt(roadWidthM)} + d)`, actual: built ? 'every floor inside the plane' : 'not built', pass: built },
  ]
  if (tower) {
    const roadNeed = gfa > MR33_BIG_GFA ? 18 : 10
    c.push({ id: 'hr-road', label: 'High-rise road access', clause: 'MR 33 ข้อ ๒', required: `road ≥ ${roadNeed} m, frontage ≥ 12 m`, actual: `road ${fmt(roadWidthM)} m, frontage ${fmt(frontageM)} m`, pass: roadWidthM >= roadNeed && frontageM >= 12 })
    c.push({ id: 'hr-far', label: 'High-rise FAR cap', clause: 'MR 33 ข้อ ๕', required: '≤ 10 : 1', actual: farUsed.toFixed(2), pass: farUsed <= 10 })
  } else {
    c.push({ id: 'h23', label: 'Stays outside MR 33', clause: 'Building Control Act s.4 · MR 33 ข้อ ๑', required: `< 23 m and < ${int(EXTRA_LARGE_M2)} m²`, actual: built ? `${fmt(height)} m, ${int(gfa)} m²` : 'not built', pass: built && !mr33 })
  }
  // nothing built: rows that judge the building can't be assessed, so show one row saying why instead
  const checklist = built ? c : [
    { id: 'built', label: 'A buildable footprint', clause: note ? 'see the note above' : 'setbacks and open space', required: 'at least one floor', actual: 'none', pass: false },
    ...c.filter((x) => x.id === 'hr-road' && !x.pass),
  ]
  const pass = built && c.every((x) => x.pass)
  const towerFloors = floors.filter((f) => f.kind === 'tower').length
  const hasPenthouse = floors.some((f) => f.kind === 'penthouse')
  const podiumFloors = floors.length - towerFloors - (hasPenthouse ? 1 : 0)
  const summary = floors.length
    ? tower ? `${floors.length} floors (${podiumFloors} podium + ${towerFloors} tower${hasPenthouse ? ' + penthouse' : ''}) · ${fmt(height)} m` : `${floors.length} floors · ${fmt(height)} m`
    : 'Not buildable'
  return {
    id, name, summary, floors, gfa, height, farUsed, covered, open,
    openRequired: fullReq.value, openBinding: fullReq.binding, permeableRequired, checklist, pass, note,
  }
}
