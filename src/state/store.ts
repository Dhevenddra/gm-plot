import { create } from 'zustand'
import type { LngLat } from '../domain/geo'
import type { BuildingType, ZoneCode } from '../domain/rules'

/**
 * Demo plot: a real surface car park on Soi Sukhumvit 3 (Nana Nuea), OpenStreetMap way 1458426117
 * (© OpenStreetMap contributors, ODbL). ~3,880 m², 7 sides; edge 5 is its 91 m frontage on the soi.
 * Road width 18 m: the soi is 4 lanes, one-way, with separate sidewalks, and the lot edge sits 9.5 m
 * from the soi centreline in OSM (estimate; the user can change it). Zone พ.5, read off the 2013 plan map (DEC-026).
 */
const DEMO: LngLat[] = [
  [100.5534928, 13.7481067], [100.553401, 13.7475735], [100.5536551, 13.747529], [100.5537324, 13.7475154],
  [100.5536965, 13.7472998], [100.5538517, 13.7472688], [100.5540066, 13.7480801],
]
const DEMO_ROAD_EDGE = 5
const DEMO_ROAD_WIDTH = 18

export interface AppState {
  plot: LngLat[]
  roadEdge: number
  roadWidthM: number
  type: BuildingType
  zone: ZoneCode
  selected: 'A' | 'B'
  drawing: boolean
  draft: LngLat[]
  setPlot: (p: LngLat[]) => void
  moveVertex: (i: number, p: LngLat) => void
  insertVertex: (afterIndex: number, p: LngLat) => void
  removeVertex: (i: number) => void
  setRoadEdge: (i: number) => void
  setRoadWidth: (w: number) => void
  setType: (t: BuildingType) => void
  setZone: (z: ZoneCode) => void
  select: (d: 'A' | 'B') => void
  startDrawing: () => void
  addDraftPoint: (p: LngLat) => void
  finishDrawing: () => void
  cancelDrawing: () => void
  resetDemo: () => void
}

const demo = () => DEMO.map((p) => [...p] as LngLat)

export const useApp = create<AppState>((set, get) => ({
  plot: demo(),
  roadEdge: DEMO_ROAD_EDGE,
  roadWidthM: DEMO_ROAD_WIDTH,
  type: 'condo',
  zone: 'พ.5',
  selected: 'B',
  drawing: false,
  draft: [],
  setPlot: (plot) => set({ plot, roadEdge: Math.min(get().roadEdge, plot.length - 1) }),
  moveVertex: (i, p) => set({ plot: get().plot.map((q, k) => (k === i ? p : q)) }),
  insertVertex: (after, p) => {
    const plot = get().plot.slice()
    plot.splice(after + 1, 0, p)
    const re = get().roadEdge
    set({ plot, roadEdge: re > after ? re + 1 : re })
  },
  removeVertex: (i) => {
    const plot = get().plot
    if (plot.length <= 3) return
    const re = get().roadEdge
    // removing corner i merges edges i-1 and i; for i = 0 the merged edge is the new last one
    const next = i === 0 ? (re === 0 ? plot.length - 2 : re - 1) : re >= i ? re - 1 : re
    set({ plot: plot.filter((_, k) => k !== i), roadEdge: next })
  },
  setRoadEdge: (roadEdge) => set({ roadEdge }),
  setRoadWidth: (roadWidthM) => set({ roadWidthM }),
  setType: (type) => set({ type }),
  setZone: (zone) => set({ zone }),
  select: (selected) => set({ selected }),
  startDrawing: () => set({ drawing: true, draft: [] }),
  addDraftPoint: (p) => {
    const d = get().draft, q = d[d.length - 1]
    // a double-click lands twice on (almost) the same spot: ignore points within ~0.5 m of the last one
    if (q && Math.abs(p[0] - q[0]) < 5e-6 && Math.abs(p[1] - q[1]) < 5e-6) return
    set({ draft: [...d, p] })
  },
  finishDrawing: () => {
    const d = get().draft
    if (d.length >= 3) set({ plot: d, roadEdge: 0, drawing: false, draft: [] })
    else set({ drawing: false, draft: [] })
  },
  cancelDrawing: () => set({ drawing: false, draft: [] }),
  resetDemo: () => set({ plot: demo(), zone: 'พ.5', roadEdge: DEMO_ROAD_EDGE, roadWidthM: DEMO_ROAD_WIDTH, drawing: false, draft: [] }),
}))
