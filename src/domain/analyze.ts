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
