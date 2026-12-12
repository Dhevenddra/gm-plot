/** One pure pipeline: inputs → validation → rules → envelope → designs. */
import { edgeLength, isSelfIntersecting, normalizeRing, ringSignedArea, type Ring } from './geom'
import { ringToLocal, type LngLat } from './geo'
import { deriveRules, type BuildingType, type RuleSet, type ZoneCode } from './rules'
import { computeEnvelope, type Envelope } from './envelope'
import { designLowRise, designTower, type Design } from './designs'

export interface AnalysisInput {
  plot: LngLat[]
  roadEdge: number
  roadWidthM: number
  type: BuildingType
  zone: ZoneCode
}

export interface Analysis {
  ok: true
  ring: Ring
  /** road edge index in `ring` (ring may be re-wound to CCW) */
  roadEdge: number
  plotArea: number
  frontage: number
  rules: RuleSet
  envelope: Envelope
  designs: Design[]
  ms: number
}

export type AnalysisResult = Analysis | { ok: false; error: string }

export function analyzeLocal(ringIn: Ring, roadEdgeIn: number, roadWidthM: number, type: BuildingType, zone: ZoneCode): AnalysisResult {
  const t0 = performance.now()
  // drop repeated corners first and carry the road edge across, so a duplicate never shifts it
  const keep: number[] = []
  for (let k = 0; k < ringIn.length; k++) {
    const q = keep.length ? ringIn[keep[keep.length - 1]] : null
    if (!q || Math.hypot(ringIn[k][0] - q[0], ringIn[k][1] - q[1]) > 1e-6) keep.push(k)
  }
  while (keep.length > 1 && Math.hypot(ringIn[keep[0]][0] - ringIn[keep[keep.length - 1]][0], ringIn[keep[0]][1] - ringIn[keep[keep.length - 1]][1]) <= 1e-6) keep.pop()
  if (keep.length !== ringIn.length) {
    let e = 0
    const r = ((roadEdgeIn % ringIn.length) + ringIn.length) % ringIn.length
    for (let j = 0; j < keep.length; j++) if (keep[j] <= r) e = j
    return analyzeLocal(keep.map((k) => ringIn[k]), e, roadWidthM, type, zone)
  }
  if (ringIn.length < 3) return { ok: false, error: 'A plot needs at least 3 corners.' }
  if (isSelfIntersecting(ringIn)) return { ok: false, error: 'The plot outline crosses itself. Move a corner to fix it.' }
  const cw = ringSignedArea(ringIn) < 0
  const ring = normalizeRing(ringIn)
  const n = ring.length
  // If we reversed the ring, edge i (a→b) becomes edge n-2-i (b→a), modulo n.
  const roadEdge = cw ? (((n - 2 - roadEdgeIn) % n) + n) % n : roadEdgeIn % n
  const plotArea = Math.abs(ringSignedArea(ring))
  if (plotArea < 100) return { ok: false, error: 'The plot is smaller than 100 m². Draw a larger plot.' }
  if (plotArea > 200_000) return { ok: false, error: 'The plot is larger than 20 ha. Draw one development plot.' }
  if (!(roadWidthM > 0)) return { ok: false, error: 'Enter a road width greater than 0 m.' }
  const frontage = edgeLength(ring, roadEdge)
  const rules = deriveRules({ zone, type, roadWidthM, frontageM: frontage, plotAreaM2: plotArea })
  const envelope = computeEnvelope({ ring, roadEdge, roadWidthM, rules })
  const di = { ring, roadEdge, roadWidthM, frontageM: frontage, plotArea, rules, envelope }
  const designs = [designLowRise(di), designTower(di)]
  return { ok: true, ring, roadEdge, plotArea, frontage, rules, envelope, designs, ms: performance.now() - t0 }
}

export function analyze(i: AnalysisInput): AnalysisResult {
  return analyzeLocal(ringToLocal(i.plot), i.roadEdge, i.roadWidthM, i.type, i.zone)
}
