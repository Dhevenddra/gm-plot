/**
 * Planar geometry in local metres (x east, y north). Pure functions, no three.js.
 * Polygons: MultiPolygon = Polygon[]; Polygon = [outer, ...holes]; Ring = [x, y][] (open).
 * Boolean ops and offsets run on Clipper2 (integer arithmetic, robust) at millimetre precision.
 */
import { Clipper, FillRule, Path64, Paths64 } from 'clipper2-js'

export type Pt = [number, number]
export type Ring = Pt[]
export type Polygon = Ring[]
export type MultiPolygon = Polygon[]

export const EMPTY: MultiPolygon = []
const S = 1000 // metres → millimetres

/** Signed area of an open ring (positive = counter-clockwise). */
export function ringSignedArea(ring: Ring): number {
  let a = 0
  const n = ring.length
  for (let i = 0; i < n; i++) {
    const [x1, y1] = ring[i]
    const [x2, y2] = ring[(i + 1) % n]
    a += x1 * y2 - x2 * y1
  }
  return a / 2
}

export function polygonArea(p: Polygon): number {
  if (!p.length) return 0
  let a = Math.abs(ringSignedArea(p[0]))
  for (let i = 1; i < p.length; i++) a -= Math.abs(ringSignedArea(p[i]))
  return a
}

export const multiArea = (m: MultiPolygon): number => m.reduce((s, p) => s + polygonArea(p), 0)

/** Open ring (no repeated closing vertex, no duplicate neighbours), counter-clockwise. */
export function normalizeRing(ring: Ring): Ring {
  const r: Ring = []
  for (const p of ring) {
    const q = r[r.length - 1]
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) r.push([p[0], p[1]])
  }
  if (r.length > 1 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) <= 1e-6) r.pop()
  return ringSignedArea(r) < 0 ? r.reverse() : r
}

function segmentsIntersect(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o = (p: Pt, q: Pt, r: Pt) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d)
  return d1 * d2 < 0 && d3 * d4 < 0
}

export function isSelfIntersecting(ring: Ring): boolean {
  const n = ring.length
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue
      if (segmentsIntersect(ring[i], ring[(i + 1) % n], ring[j], ring[(j + 1) % n])) return true
    }
  }
  return false
}

export function edgeLength(ring: Ring, i: number): number {
  const a = ring[i], b = ring[(i + 1) % ring.length]
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

// ---------- Clipper conversion ----------
function ringToPath(r: Ring, wantCCW: boolean): Path64 {
  const p = new Path64()
  const src = (ringSignedArea(r) > 0) === wantCCW ? r : r.slice().reverse()
  for (const [x, y] of src) p.push({ x: Math.round(x * S), y: Math.round(y * S) })
  return p
}

function toPaths(m: MultiPolygon): Paths64 {
  const out = new Paths64()
  for (const poly of m) poly.forEach((r, k) => out.push(ringToPath(r, k === 0)))
  return out
}

function pathToRing(p: Path64): Ring {
  return p.map((q) => [q.x / S, q.y / S] as Pt)
}

function pointInRing([x, y]: Pt, r: Ring): boolean {
  let inside = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Clipper returns outers CCW and holes CW, unnested: group holes into their outers. */
function fromPaths(ps: Paths64): MultiPolygon {
  const rings = ps.map(pathToRing).filter((r) => r.length >= 3)
  const outers = rings.filter((r) => ringSignedArea(r) > 0)
  const holes = rings.filter((r) => ringSignedArea(r) < 0)
  const polys: MultiPolygon = outers.map((o) => [o])
  for (const h of holes) {
    const host = polys.find((p) => pointInRing(h[0], p[0]))
    if (host) host.push(h)
  }
  return clean(polys)
}

/** Drop slivers below 0.5 m². */
export function clean(m: MultiPolygon): MultiPolygon {
  return m.filter((p) => polygonArea(p) > 0.5)
}

// ---------- operations ----------
/**
 * Polygon of every point within r of segment ab (a capsule), as a CCW ring.
 * We build offsets from capsules ourselves: clipper2-js's InflatePaths returns wrong shapes (tested).
 */
export function capsule(a: Pt, b: Pt, r: number, seg = 12): Ring {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
  const out: Ring = []
  for (let k = 0; k <= seg; k++) {
    const t = ang - Math.PI / 2 + (Math.PI * k) / seg // around b: -normal → +dir → +normal
    out.push([b[0] + r * Math.cos(t), b[1] + r * Math.sin(t)])
  }
  for (let k = 0; k <= seg; k++) {
    const t = ang + Math.PI / 2 + (Math.PI * k) / seg // around a: +normal → -dir → -normal
    out.push([a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)])
  }
  return out
}

function capsulesPaths(rings: Ring[], dist: (ringIdx: number, edge: number) => number): Paths64 {
  const caps = new Paths64()
  rings.forEach((ring, ri) => ring.forEach((a, i) => {
    const d = dist(ri, i)
    if (d > 0) caps.push(ringToPath(capsule(a, ring[(i + 1) % ring.length], d), true))
  }))
  return caps
}

/** Grow a ring outward by d metres (union with edge capsules). */
export function grow(ring: Ring, d: number): MultiPolygon {
  const caps = capsulesPaths([ring], () => d)
  caps.push(ringToPath(ring, true))
  return fromPaths(Clipper.Union(caps, undefined, FillRule.NonZero))
}

/** Remove everything within distance d[i] of edge i of `ring` (per-edge setbacks, exact distance). */
export function setbackFootprint(ring: Ring, distances: number[]): MultiPolygon {
  const caps = capsulesPaths([ring], (_, i) => distances[i])
  if (!caps.length) return [[ring]]
  return fromPaths(Clipper.Difference(toPaths([[ring]]), caps, FillRule.NonZero))
}

/** Uniform inward offset by t metres (distance-exact: sharp convex corners, rounded reflex ones). */
export function inset(m: MultiPolygon, t: number): MultiPolygon {
  if (t <= 0 || !m.length) return m
  const rings = m.flat()
  const caps = capsulesPaths(rings, () => t)
  return fromPaths(Clipper.Difference(toPaths(m), caps, FillRule.NonZero))
}

/** Keep the part of m whose signed distance to the line through p (unit normal n) is ≥ c. */
export function clipHalfPlane(m: MultiPolygon, p: Pt, n: Pt, c: number): MultiPolygon {
  if (!m.length) return m
  const big = 5000
  const ox = p[0] + n[0] * c, oy = p[1] + n[1] * c
  const tx = -n[1], ty = n[0]
  const rect: Ring = [
    [ox - tx * big, oy - ty * big],
    [ox + tx * big, oy + ty * big],
    [ox + tx * big + n[0] * big, oy + ty * big + n[1] * big],
    [ox - tx * big + n[0] * big, oy - ty * big + n[1] * big],
  ]
  return fromPaths(Clipper.Intersect(toPaths(m), toPaths([[rect]]), FillRule.NonZero))
}

export function intersect(a: MultiPolygon, b: MultiPolygon): MultiPolygon {
  if (!a.length || !b.length) return EMPTY
  return fromPaths(Clipper.Intersect(toPaths(a), toPaths(b), FillRule.NonZero))
}

/** Area of `inner` outside `outer` is below tol (m²). Used by correctness tests. */
export function containedIn(inner: MultiPolygon, outer: MultiPolygon, tol = 0.05): boolean {
  const outside = fromPaths(Clipper.Difference(toPaths(inner), toPaths(outer), FillRule.NonZero))
  return multiArea(outside) <= tol
}

/** Inward unit normal of edge i for a counter-clockwise ring. */
export function inwardNormal(ring: Ring, i: number): Pt {
  const a = ring[i], b = ring[(i + 1) % ring.length]
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]
}

export function centroid(ring: Ring): Pt {
  let x = 0, y = 0
  for (const p of ring) { x += p[0]; y += p[1] }
  return [x / ring.length, y / ring.length]
}
