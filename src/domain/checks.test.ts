/** Correctness checks from .claude/skills/domain/SKILL.md, run with `npm test`. */
import { describe, expect, it } from 'vitest'
import { analyzeLocal, type Analysis } from './analyze'
import { containedIn, inset, multiArea, type Ring } from './geom'
import { roadSetback } from './rules'
import { planeSlice } from './envelope'

// Reference R: 40 (deep) × 50 (wide) m, road along the 50 m south edge (edge 0), CCW.
const R: Ring = [[0, 0], [50, 0], [50, 40], [0, 40]]
const run = (ring: Ring, road = 12, edge = 0, type: 'condo' | 'office' = 'condo') => {
  const r = analyzeLocal(ring, edge, road, type, 'ย.10')
  if (!r.ok) throw new Error(r.error)
  return r as Analysis
}

describe('reference plot R (40 × 50 m, 12 m road)', () => {
  const a = run(R)
  it('max GFA = FAR 8 × 2,000 = 16,000 m²', () => {
    expect(a.plotArea).toBeCloseTo(2000, 6)
    expect(a.rules.maxGfa).toBeCloseTo(16000, 6)
  })
  it('envelope footprints are exact: low (50−6)×(40−1.2−3), high 38×28', () => {
    expect(multiArea(a.envelope.lowFootprint)).toBeCloseTo(44 * 35.8, 0)
    expect(multiArea(a.envelope.highFootprint)).toBeCloseTo(38 * 28, 0)
    expect(multiArea(inset([[R]], 5))).toBeCloseTo(40 * 30, 0)
  })
  it('setbacks: 1.2 m low-rise, 6 m high-rise', () => {
    expect(a.rules.road.lowRise).toBeCloseTo(1.2, 6)
    expect(a.rules.road.highRise).toBe(6)
  })
  it('height plane: 36 m at d = 6 m, 92 m at d = 34 m', () => {
    const strip = (d0: number, d1: number): Ring => [[10, d0], [40, d0], [40, d1], [10, d1]]
    // a strip from d=6 to d=7 survives at 36 m (needs d ≥ 6) but not at 40 m (needs d ≥ 8)
    expect(multiArea(planeSlice([[strip(6, 7)]], R, 0, 12, 36))).toBeGreaterThan(29)
    expect(multiArea(planeSlice([[strip(6, 7)]], R, 0, 12, 40))).toBe(0)
    expect(multiArea(planeSlice([[strip(34, 35)]], R, 0, 12, 92))).toBeGreaterThan(29)
    expect(multiArea(planeSlice([[strip(34, 35)]], R, 0, 12, 94))).toBe(0)
  })
  it('open-space and permeable requirements follow the formulas', () => {
    for (const d of a.designs) {
      expect(d.permeableRequired).toBeCloseTo(0.5 * 0.04 * d.gfa, 6)
      const largest = Math.max(...d.floors.map((f) => f.area))
      const expected = Math.max(0.04 * d.gfa, 0.3 * largest, d.height >= 23 ? 0.3 * 2000 : 0)
      expect(d.openRequired).toBeCloseTo(expected, 6)
    }
  })
})

describe('road width changes the setback (MR 55 ข้อ ๔๑)', () => {
  it('8 m → 2 m from the plot; 25 m → 2 m; 15 m → 1.5 m', () => {
    expect(roadSetback(8).distance).toBe(2)
    expect(roadSetback(25).distance).toBe(2)
    expect(roadSetback(15).distance).toBeCloseTo(1.5, 6)
  })
  it('8 m road: tower fails the MR 33 gate, low-rise passes', () => {
    const a = run(R, 8)
    expect(a.rules.highRiseAllowed).toBe(false)
    const [A, B] = a.designs
    expect(A.pass).toBe(true)
    expect(B.pass).toBe(false)
  })
})

describe('designs: floor areas add up and stay inside the envelope', () => {
  const shapes: Record<string, Ring> = {
    R,
    L: [[0, 0], [60, 0], [60, 25], [30, 25], [30, 55], [0, 55]],
    trapezoid: [[0, 0], [30, 0], [55, 45], [-10, 45]],
    concave7: [[0, 0], [45, -5], [60, 20], [40, 30], [48, 55], [10, 50], [-5, 25]],
  }
  for (const [name, ring] of Object.entries(shapes)) {
    it(`${name}: Σ plates = GFA, GFA ≤ max, plates ⊂ envelope footprint`, () => {
      const a = run(ring, 16)
      for (const d of a.designs) {
        const sum = d.floors.reduce((s, f) => s + f.area, 0)
        expect(Math.abs(sum - d.gfa)).toBeLessThan(1)
        expect(d.gfa).toBeLessThanOrEqual(a.rules.maxGfa + 0.5)
        expect(d.farUsed).toBeCloseTo(d.gfa / a.plotArea, 9)
        const fp = d.id === 'A' ? a.envelope.lowFootprint : a.envelope.highFootprint
        for (const f of d.floors) {
          expect(containedIn(f.poly, fp)).toBe(true)
          // plane: every vertex satisfies h ≤ 2(w + d)
          for (const poly of f.poly) for (const r of poly) for (const [, y] of r) {
            if (name === 'R') expect(f.z1).toBeLessThanOrEqual(2 * (16 + y) + 1e-6)
          }
        }
        if (d.id === 'A' && d.floors.length) expect(d.height).toBeLessThan(23)
        if (d.floors.length) expect(d.open + 0.5).toBeGreaterThanOrEqual(d.openRequired)
      }
    })
  }
  it('concave plot: envelope follows the outline, not the bounding box', () => {
    const a = run(shapes.L, 16)
    const bbox = 60 * 55
    expect(multiArea(a.envelope.lowFootprint)).toBeLessThan(a.plotArea)
    expect(a.plotArea).toBeLessThan(bbox * 0.75)
  })
})

describe('invariants', () => {
  it('shrinking the plot never increases the allowed GFA', () => {
    const big = run(R), small = run([[0, 0], [40, 0], [40, 40], [0, 40]])
    expect(small.rules.maxGfa).toBeLessThan(big.rules.maxGfa)
  })
  it('widening the road never shrinks the envelope height', () => {
    expect(run(R, 16).envelope.maxHeight).toBeGreaterThanOrEqual(run(R, 12).envelope.maxHeight)
  })
  it('a self-intersecting plot is rejected', () => {
    const r = analyzeLocal([[0, 0], [40, 40], [40, 0], [0, 40]], 0, 12, 'condo', 'ย.10')
    expect(r.ok).toBe(false)
  })
  it('clockwise input gives the same result as CCW', () => {
    const cw: Ring = [[0, 40], [50, 40], [50, 0], [0, 0]] // edge 2 is the south edge (50,0)->(0,0)
    const a = run(cw, 12, 2), b = run(R, 12, 0)
    expect(a.frontage).toBeCloseTo(50, 6)
    expect(a.designs[0].gfa).toBeCloseTo(b.designs[0].gfa, 3)
  })
  it('runs fast enough for live updates', () => {
    const a = run(R, 16)
    expect(a.ms).toBeLessThan(400)
  })
})
