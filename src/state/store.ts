import { create } from 'zustand'
import type { LngLat } from '../domain/geo'
import type { BuildingType, ZoneCode } from '../domain/rules'

/**
 * Demo plot: a real surface car park on Soi Sukhumvit 3 (Nana Nuea), OpenStreetMap way 1458426117
 * (© OpenStreetMap contributors, ODbL). ~3,880 m², 7 sides; edge 5 is its 91 m frontage on the soi.
 * Road width 18 m: the soi is 4 lanes, one-way, with separate sidewalks, and the lot edge sits 9.5 m
 * from the soi centreline in OSM (estimate; the user can change it). Zone ย.10 is assumed (SCOPE R2).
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
  zone: 'ย.10',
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
    set({ plot: plot.filter((_, k) => k !== i), roadEdge: Math.max(0, re >= i ? re - 1 : re) % (plot.length - 1) })
  },
  setRoadEdge: (roadEdge) => set({ roadEdge }),
  setRoadWidth: (roadWidthM) => set({ roadWidthM }),
  setType: (type) => set({ type }),
  select: (selected) => set({ selected }),
  startDrawing: () => set({ drawing: true, draft: [] }),
  addDraftPoint: (p) => set({ draft: [...get().draft, p] }),
  finishDrawing: () => {
    const d = get().draft
    if (d.length >= 3) set({ plot: d, roadEdge: 0, drawing: false, draft: [] })
    else set({ drawing: false, draft: [] })
  },
  cancelDrawing: () => set({ drawing: false, draft: [] }),
  resetDemo: () => set({ plot: demo(), roadEdge: DEMO_ROAD_EDGE, roadWidthM: DEMO_ROAD_WIDTH, drawing: false, draft: [] }),
}))
