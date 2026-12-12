import { create } from 'zustand'
import { ringToLngLat, type LngLat } from '../domain/geo'
import type { BuildingType, ZoneCode } from '../domain/rules'

/** Demo plot (local metres around ORIGIN): an irregular 5-sided plot facing a soi on its south edge. */
const DEMO_LOCAL: [number, number][] = [[-28, -22], [30, -26], [36, 8], [8, 30], [-24, 18]]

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

const demo = () => ringToLngLat(DEMO_LOCAL)

export const useApp = create<AppState>((set, get) => ({
  plot: demo(),
  roadEdge: 0,
  roadWidthM: 12,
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
  resetDemo: () => set({ plot: demo(), roadEdge: 0, roadWidthM: 12, drawing: false, draft: [] }),
}))
