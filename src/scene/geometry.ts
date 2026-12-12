/** Plan (x east, y north, metres) → three.js geometry. World = (x, z, -y), Y up. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { MultiPolygon, Ring } from '../domain/geom'

export const planToWorld = (x: number, y: number, z = 0) => new THREE.Vector3(x, z, -y)

function ringToShapePts(r: Ring) {
  return r.map(([x, y]) => new THREE.Vector2(x, y))
}

export function multiToShapes(m: MultiPolygon): THREE.Shape[] {
  return m.map((poly) => {
    const s = new THREE.Shape(ringToShapePts(poly[0]))
    for (const h of poly.slice(1)) s.holes.push(new THREE.Path(ringToShapePts(h)))
    return s
  })
}

/** Extrude a footprint from z0 to z1 (world Y). */
export function prism(m: MultiPolygon, z0: number, z1: number): THREE.BufferGeometry | null {
  const shapes = multiToShapes(m)
  if (!shapes.length || z1 - z0 <= 0) return null
  const g = new THREE.ExtrudeGeometry(shapes, { depth: z1 - z0, bevelEnabled: false })
  g.rotateX(-Math.PI / 2) // shape (x, y) at depth z → world (x, z, -y)
  g.translate(0, z0, 0)
  return g
}

export function stack(parts: { poly: MultiPolygon; z0: number; z1: number }[]): THREE.BufferGeometry | null {
  const gs = parts.map((p) => prism(p.poly, p.z0, p.z1)).filter((g): g is THREE.BufferGeometry => !!g)
  if (!gs.length) return null
  const merged = mergeGeometries(gs, false)
  gs.forEach((g) => g.dispose())
  return merged
}

export function flatShape(r: Ring, y = 0): THREE.BufferGeometry {
  const g = new THREE.ShapeGeometry(new THREE.Shape(ringToShapePts(r)))
  g.rotateX(-Math.PI / 2)
  g.translate(0, y, 0)
  return g
}

/** Join consecutive slices with the same footprint into one taller prism (fewer meshes to build). */
export function mergeRuns(parts: { poly: MultiPolygon; z0: number; z1: number }[]): { poly: MultiPolygon; z0: number; z1: number }[] {
  const key = (m: MultiPolygon) => m.map((pg) => pg.map((r) => r.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(';')).join('|')).join('/')
  const out: { poly: MultiPolygon; z0: number; z1: number; k: string }[] = []
  for (const p of parts) {
    const k = key(p.poly)
    const last = out[out.length - 1]
    if (last && last.k === k && Math.abs(last.z1 - p.z0) < 1e-6) last.z1 = p.z1
    else out.push({ ...p, k })
  }
  return out.map(({ poly, z0, z1 }) => ({ poly, z0, z1 }))
}
