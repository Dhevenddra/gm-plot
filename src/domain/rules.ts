/**
 * Rule engine: the 2013 Bangkok Comprehensive Plan (zones พ.5 and ย.10) + MR 55 + MR 33.
 * Values and clauses: docs/research/01-verification.md, .claude/skills/domain/SKILL.md.
 */

export type BuildingType = 'condo' | 'office'
export type ZoneCode = 'พ.5' | 'ย.10'

export interface ZoneRule {
  code: ZoneCode
  name: string
  far: number
  osrPct: number
  permeableShareOfOpen: number
  clause: string
}

export const ZONES: Record<ZoneCode, ZoneRule> = {
  // the demo lot's zone, read off the 2013 plan map (DEC-026)
  'พ.5': {
    code: 'พ.5',
    name: 'Commercial (city centre)',
    far: 10,
    osrPct: 3,
    permeableShareOfOpen: 0.5,
    clause: 'Plan 2556 ข้อ ๒๒',
  },
  'ย.10': {
    code: 'ย.10',
    name: 'High-density residential (inner city, next to the CBD)',
    far: 8,
    osrPct: 4,
    permeableShareOfOpen: 0.5,
    clause: 'Plan 2556 ข้อ ๑๗',
  },
}

export const HIGH_RISE_M = 23
export const EXTRA_LARGE_M2 = 10_000

export interface TypeAssumptions {
  groundFloorM: number
  floorToFloorM: number
  /** MR 55 ข้อ ๓๓: open space as a share of the largest floor */
  openShareOfLargestFloor: number
  /** MR 33 ข้อ ๖: open space as a share of the plot, if high-rise */
  openShareOfPlotHighRise: number
  label: string
}

export const TYPES: Record<BuildingType, TypeAssumptions> = {
  condo: { groundFloorM: 4.5, floorToFloorM: 3.2, openShareOfLargestFloor: 0.3, openShareOfPlotHighRise: 0.3, label: 'Condominium' },
  office: { groundFloorM: 4.5, floorToFloorM: 4.0, openShareOfLargestFloor: 0.1, openShareOfPlotHighRise: 0.1, label: 'Office' },
}

/** MR 55 ข้อ ๔๑: building line distance from the plot's road edge (road boundary assumed = plot edge). */
export function roadSetback(roadWidthM: number): { distance: number; text: string } {
  const w = roadWidthM
  if (w < 6) return { distance: Math.max(0, 6 - w / 2), text: `road < 10 m: 6 m from the centreline → ${fmt(Math.max(0, 6 - w / 2))} m from the plot` }
  if (w < 10) return { distance: Math.max(0, 6 - w / 2), text: `road < 10 m: 6 m from the centreline → ${fmt(6 - w / 2)} m from the plot` }
  if (w <= 20) return { distance: w / 10, text: `road 10–20 m: 1/10 of the width = ${fmt(w / 10)} m` }
  return { distance: 2, text: 'road > 20 m: 2 m from the road boundary' }
}

/** MR 55 ข้อ ๕๐: walls with openings, by building height. */
export function sideSetback(heightM: number): number {
  if (heightM <= 9) return 2
  if (heightM < HIGH_RISE_M) return 3
  return 6 // MR 33 ข้อ ๔ takes over
}

export interface RuleRow {
  id: string
  label: string
  value: string
  clause: string
  note?: string
}

export interface RuleInput {
  zone: ZoneCode
  type: BuildingType
  roadWidthM: number
  frontageM: number
  plotAreaM2: number
}

export interface RuleSet {
  zone: ZoneRule
  type: TypeAssumptions
  maxGfa: number
  road: { lowRise: number; highRise: number; text: string }
  side: { lowRise: number; highRise: number }
  highRiseAllowed: boolean
  highRiseReasons: string[]
  rows: RuleRow[]
}

export function deriveRules(i: RuleInput): RuleSet {
  const zone = ZONES[i.zone]
  const type = TYPES[i.type]
  const maxGfa = zone.far * i.plotAreaM2
  const rs = roadSetback(i.roadWidthM)
  const highRiseReasons: string[] = []
  if (i.roadWidthM < 10) highRiseReasons.push(`road ${fmt(i.roadWidthM)} m < 10 m (MR 33 ข้อ ๒)`)
  if (i.frontageM < 12) highRiseReasons.push(`frontage ${fmt(i.frontageM)} m < 12 m (MR 33 ข้อ ๒)`)
  const highRiseRoad = Math.max(rs.distance, 6)

  const rows: RuleRow[] = [
    { id: 'far', label: 'Floor area ratio', value: `${zone.far} : 1 → max ${int(maxGfa)} m²`, clause: `${zone.clause}(๑)` },
    { id: 'osr', label: 'Open space ratio', value: `≥ ${zone.osrPct}% of total floor area`, clause: `${zone.clause}(๒)` },
    { id: 'perm', label: 'Permeable planted area', value: `≥ ${zone.permeableShareOfOpen * 100}% of the required open space`, clause: `${zone.clause}(๒)` },
    { id: 'open55', label: 'Open space, every building', value: `≥ ${type.openShareOfLargestFloor * 100}% of the largest floor`, clause: 'MR 55 ข้อ ๓๓' },
    { id: 'road', label: 'Road setback', value: `${fmt(rs.distance)} m (low-rise) · ${fmt(highRiseRoad)} m (high-rise)`, clause: 'MR 55 ข้อ ๔๑ · MR 33 ข้อ ๔', note: rs.text },
    { id: 'side', label: 'Side and rear setback', value: '2 m ≤ 9 m · 3 m < 23 m · 6 m high-rise', clause: 'MR 55 ข้อ ๕๐ · MR 33 ข้อ ๔' },
    { id: 'plane', label: 'Height plane', value: `h ≤ 2 × (${fmt(i.roadWidthM)} m + distance from the road edge)`, clause: 'MR 55 ข้อ ๔๔' },
    {
      id: 'hr', label: 'High-rise (≥ 23 m) allowed',
      value: highRiseReasons.length ? 'No' : 'Yes',
      clause: 'MR 33 ข้อ ๒',
      note: highRiseReasons.length ? highRiseReasons.join('; ') : `road ≥ 10 m and frontage ≥ 12 m; open space ≥ ${type.openShareOfPlotHighRise * 100}% of the plot`,
    },
  ]
  return {
    zone, type, maxGfa,
    road: { lowRise: rs.distance, highRise: highRiseRoad, text: rs.text },
    side: { lowRise: 3, highRise: 6 },
    highRiseAllowed: highRiseReasons.length === 0,
    highRiseReasons,
    rows,
  }
}

export const fmt = (n: number) => (Math.round(n * 10) / 10).toLocaleString('en-US')
export const int = (n: number) => Math.round(n).toLocaleString('en-US')
