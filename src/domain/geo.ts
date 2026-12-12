/** WGS84 lng/lat <-> local metres around a fixed origin (equirectangular; fine below ~2 km). */
import type { Pt, Ring } from './geom'

export type LngLat = [number, number]

/** Fixed scene origin: centre of the demo lot (Soi Sukhumvit 3, Khlong Toei Nuea, Watthana). */
export const ORIGIN: LngLat = [100.55369, 13.74762]

const M_PER_DEG_LAT = 110_574
const mPerDegLng = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180)

export function toLocal([lng, lat]: LngLat, origin: LngLat = ORIGIN): Pt {
  return [(lng - origin[0]) * mPerDegLng(origin[1]), (lat - origin[1]) * M_PER_DEG_LAT]
}

export function toLngLat([x, y]: Pt, origin: LngLat = ORIGIN): LngLat {
  return [origin[0] + x / mPerDegLng(origin[1]), origin[1] + y / M_PER_DEG_LAT]
}

export const ringToLocal = (r: LngLat[], origin: LngLat = ORIGIN): Ring => r.map((p) => toLocal(p, origin))
export const ringToLngLat = (r: Ring, origin: LngLat = ORIGIN): LngLat[] => r.map((p) => toLngLat(p, origin))

/** Thai land units: 1 rai = 4 ngan = 400 sq wah = 1,600 m². */
export function toRaiNganWah(m2: number): { rai: number; ngan: number; wah: number; text: string } {
  const wahTotal = m2 / 4
  const rai = Math.floor(wahTotal / 400)
  const ngan = Math.floor((wahTotal - rai * 400) / 100)
  const wah = wahTotal - rai * 400 - ngan * 100
  return { rai, ngan, wah, text: `${rai}-${ngan}-${wah.toFixed(1)}` }
}
