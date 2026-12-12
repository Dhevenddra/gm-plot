/**
 * Allowed envelope = per-edge setback footprint ∩ the MR 55 ข้อ ๔๔ height plane, sliced by height.
 * Two tiers: low-rise (< 23 m: MR 55 setbacks) and high-rise (≥ 23 m: 6 m all round, MR 33 ข้อ ๔).
 */
import { clipHalfPlane, inwardNormal, multiArea, setbackFootprint, type MultiPolygon, type Ring } from './geom'
import { HIGH_RISE_M, type RuleSet } from './rules'

export interface Slice {
  z0: number
  z1: number
  poly: MultiPolygon
  area: number
}

export interface Envelope {
  lowFootprint: MultiPolygon
  highFootprint: MultiPolygon
  low: Slice[]
  high: Slice[]
  maxHeight: number
}

export interface EnvelopeInput {
  ring: Ring // CCW, local metres
  roadEdge: number
  roadWidthM: number
  rules: RuleSet
}

/** Clip a footprint to the part where the 2:1 plane allows `height` (d measured from the plot's road edge). */
export function planeSlice(fp: MultiPolygon, ring: Ring, roadEdge: number, roadWidthM: number, height: number): MultiPolygon {
  // h <= 2 (w + d)  ⇔  d >= h/2 - w
  const need = height / 2 - roadWidthM
  if (need <= 0 || !fp.length) return fp
  const o = ring[roadEdge]
  const n = inwardNormal(ring, roadEdge)
  // Fast path: every vertex already far enough from the road line → unchanged.
  let minD = Infinity
  for (const poly of fp) for (const r of poly) for (const [x, y] of r) minD = Math.min(minD, (x - o[0]) * n[0] + (y - o[1]) * n[1])
  if (need <= minD) return fp
  return clipHalfPlane(fp, o, n, need)
}

export function footprintFor(ring: Ring, roadEdge: number, road: number, side: number): MultiPolygon {
  const d = ring.map((_, i) => (i === roadEdge ? Math.max(road, 0) : side))
  return setbackFootprint(ring, d)
}

export function computeEnvelope(i: EnvelopeInput, step = 3.2, cap = 240): Envelope {
  const { ring, roadEdge, roadWidthM, rules } = i
  const lowFootprint = footprintFor(ring, roadEdge, rules.road.lowRise, rules.side.lowRise)
  const highFootprint = footprintFor(ring, roadEdge, rules.road.highRise, rules.side.highRise)

  const low: Slice[] = []
  for (let z = 0; z < HIGH_RISE_M - 1e-6; z += step) {
    const z1 = Math.min(z + step, HIGH_RISE_M)
    const poly = planeSlice(lowFootprint, ring, roadEdge, roadWidthM, z1)
    const area = multiArea(poly)
    if (area < 1) break
    low.push({ z0: z, z1, poly, area })
  }

  const high: Slice[] = []
  if (rules.highRiseAllowed) {
    for (let z = HIGH_RISE_M; z < cap; z += step) {
      const z1 = z + step
      const poly = planeSlice(highFootprint, ring, roadEdge, roadWidthM, z1)
      const area = multiArea(poly)
      if (area < 20) break
      high.push({ z0: z, z1, poly, area })
    }
  }
  const top = high.length ? high[high.length - 1].z1 : low.length ? low[low.length - 1].z1 : 0
  return { lowFootprint, highFootprint, low, high, maxHeight: top }
}
