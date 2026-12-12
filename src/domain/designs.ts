/**
 * Two concept designs fitted to the envelope (DEC-010):
 *  A — low-rise block just under 23 m (MR 55 only)
 *  B — podium + tower (MR 33)
 * Each maximises floor area within FAR and the open-space rules, then gets a pass/fail checklist.
 */
import { inset, multiArea, type MultiPolygon, type Ring } from './geom'
import { planeSlice, type Envelope } from './envelope'
import { HIGH_RISE_M, fmt, int, type RuleSet } from './rules'

export interface Floor {
  z0: number
  z1: number
  poly: MultiPolygon
  area: number
  kind: 'ground' | 'podium' | 'tower' | 'typical'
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
    return { floors, gfa, covered, req, ok: floors.length > 0 && plotArea - covered >= req.value && gfa <= rules.maxGfa }
  }
  const t = searchMin((x) => evalAt(x).ok)
  const r = evalAt(t ?? 0)
  return finish(i, 'A', 'Low-rise block', r.floors, r.req, false, t === null ? 'No low-rise footprint satisfies the open-space and FAR rules on this plot.' : undefined)
}

// ---------- Design B: podium + tower ----------
const PODIUM_FLOORS = 3

function buildTower(i: DesignInput, tp: number, towerInset: number): Floor[] {
  const { rules, ring, roadEdge, roadWidthM, envelope } = i
  const { groundFloorM: g, floorToFloorM: f } = rules.type
  const podiumBase = inset(envelope.highFootprint, tp)
  const towerBase = inset(envelope.highFootprint, Math.max(tp, towerInset))
  const towerBaseArea = multiArea(towerBase)
  const floors: Floor[] = []
  let gfa = 0
  for (let k = 0; ; k++) {
    const z1 = floorTop(k, g, f)
    const z0 = k === 0 ? 0 : floorTop(k - 1, g, f)
    const isPodium = k < PODIUM_FLOORS
    const poly = planeSlice(isPodium ? podiumBase : towerBase, ring, roadEdge, roadWidthM, z1)
    const area = multiArea(poly)
    if (area < 30 || (!isPodium && area < 0.6 * towerBaseArea)) break
    if (gfa + area > rules.maxGfa) break
    if (z1 > 240) break
    floors.push({ z0, z1, poly, area, kind: k === 0 ? 'ground' : isPodium ? 'podium' : 'tower' })
    gfa += area
  }
  return floors
}

export function designTower(i: DesignInput): Design {
  const { plotArea, rules, envelope } = i
  const name = 'Podium + tower'
  if (!rules.highRiseAllowed || !envelope.highFootprint.length) {
    // Still show what a tower would look like, but it fails the MR 33 gate.
    const r = finish(i, 'B', name, [], { value: 0, binding: '' }, true,
      rules.highRiseReasons.length ? `High-rise not allowed: ${rules.highRiseReasons.join('; ')}.` : 'No buildable area after the 6 m high-rise clearances.')
    return r
  }
  // Tower plate target: a slender floor plate, 35% of the plot, between 350 and 1,400 m².
  const target = Math.min(1400, Math.max(350, 0.35 * plotArea))
  const towerInset = searchMin((s) => multiArea(inset(envelope.highFootprint, s)) <= target, 0, 40, 14) ?? 0

  const evalAt = (tp: number) => {
    const floors = buildTower(i, tp, towerInset)
    const gfa = floors.reduce((s, fl) => s + fl.area, 0)
    const largest = floors.reduce((m, fl) => Math.max(m, fl.area), 0)
    const covered = floors[0]?.area ?? 0
    const top = floors.length ? floors[floors.length - 1].z1 : 0
    const req = openRequirement(i, gfa, largest, top >= HIGH_RISE_M)
    return { floors, req, ok: floors.length > 0 && plotArea - covered >= req.value }
  }
  const tp = searchMin((x) => evalAt(x).ok, 0, 40, 14)
  const r = evalAt(tp ?? 0)
  return finish(i, 'B', name, r.floors, r.req, true, tp === null ? 'No podium footprint satisfies the open-space rules.' : undefined)
}

// ---------- shared: metrics + checklist ----------
function finish(i: DesignInput, id: 'A' | 'B', name: string, floors: Floor[], req: OpenReq, tower: boolean, note?: string): Design {
  const { plotArea, rules, roadWidthM, frontageM } = i
  const gfa = floors.reduce((s, f) => s + f.area, 0)
  const height = floors.length ? floors[floors.length - 1].z1 : 0
  const covered = floors[0]?.area ?? 0
  const open = plotArea - covered
  const largest = floors.reduce((m, f) => Math.max(m, f.area), 0)
  const highRise = height >= HIGH_RISE_M
  const fullReq = floors.length ? openRequirement(i, gfa, largest, highRise) : req
  const osrOpen = (rules.zone.osrPct / 100) * gfa
  const permeableRequired = rules.zone.permeableShareOfOpen * osrOpen
  const farUsed = gfa / plotArea

  const c: CheckItem[] = [
    { id: 'far', label: 'Floor area within FAR', clause: `${rules.zone.clause}(๑)`, required: `≤ ${int(rules.maxGfa)} m²`, actual: `${int(gfa)} m² (FAR ${farUsed.toFixed(2)})`, pass: gfa <= rules.maxGfa + 0.5 },
    { id: 'open', label: 'Open space', clause: fullReq.binding, required: `≥ ${int(fullReq.value)} m²`, actual: `${int(open)} m²`, pass: floors.length > 0 && open + 0.5 >= fullReq.value },
    { id: 'perm', label: 'Permeable planted area', clause: `${rules.zone.clause}(๒)`, required: `≥ ${int(permeableRequired)} m²`, actual: `${int(open)} m² open available`, pass: open >= permeableRequired },
    { id: 'road', label: 'Road setback', clause: tower ? 'MR 33 ข้อ ๔' : 'MR 55 ข้อ ๔๑', required: `≥ ${fmt(tower ? rules.road.highRise : rules.road.lowRise)} m`, actual: 'met by the envelope', pass: floors.length > 0 },
    { id: 'side', label: tower ? 'Clearance from boundaries' : 'Side and rear setback', clause: tower ? 'MR 33 ข้อ ๔' : 'MR 55 ข้อ ๕๐', required: `≥ ${tower ? 6 : 3} m`, actual: 'met by the envelope', pass: floors.length > 0 },
    { id: 'plane', label: '2:1 height plane', clause: 'MR 55 ข้อ ๔๔', required: `h ≤ 2 × (${fmt(roadWidthM)} + d)`, actual: 'every floor inside the plane', pass: floors.length > 0 },
  ]
  if (tower) {
    const roadNeed = gfa > 30_000 ? 18 : 10
    c.push({ id: 'hr-road', label: 'High-rise road access', clause: 'MR 33 ข้อ ๒', required: `road ≥ ${roadNeed} m, frontage ≥ 12 m`, actual: `road ${fmt(roadWidthM)} m, frontage ${fmt(frontageM)} m`, pass: roadWidthM >= roadNeed && frontageM >= 12 })
    c.push({ id: 'hr-far', label: 'High-rise FAR cap', clause: 'MR 33 ข้อ ๕', required: '≤ 10 : 1', actual: farUsed.toFixed(2), pass: farUsed <= 10 })
  } else {
    c.push({ id: 'h23', label: 'Stays below the high-rise line', clause: 'Building Control Act s.4 (23 m)', required: '< 23 m', actual: `${fmt(height)} m`, pass: height < HIGH_RISE_M && floors.length > 0 })
  }
  const pass = c.every((x) => x.pass)
  const towerFloors = floors.filter((f) => f.kind === 'tower').length
  const summary = floors.length
    ? tower ? `${floors.length} floors (${floors.length - towerFloors} podium + ${towerFloors} tower) · ${fmt(height)} m` : `${floors.length} floors · ${fmt(height)} m`
    : 'Not buildable'
  return {
    id, name, summary, floors, gfa, height, farUsed, covered, open,
    openRequired: fullReq.value, openBinding: fullReq.binding, permeableRequired, checklist: c, pass, note,
  }
}
