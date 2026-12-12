import { useMemo, useRef } from 'react'
import { Building2 } from 'lucide-react'
import { Stage } from './scene/Stage'
import { InputPanel, ResultsPanel } from './ui/Panels'
import { useApp } from './state/store'
import { ZONES } from './domain/rules'
import { useAnalysis } from './state/useAnalysis'

function TopBar() {
  const zone = useApp((s) => s.zone)
  return (
    <header className="glass pointer-events-auto absolute inset-x-3 top-3 z-20 flex h-12 items-center justify-between rounded-pill pl-2 pr-3 md:inset-x-6 md:top-4 md:h-14 md:pl-3 md:pr-4">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-full bg-ink text-accent">
          <Building2 size={18} strokeWidth={1.75} />
        </div>
        <span className="text-body font-semibold tracking-tight">Plot Feasibility</span>
        <span className="hidden text-small text-ink-2 lg:inline">Bangkok · Comprehensive Plan 2013 · MR 55 · MR 33</span>
      </div>
      <span className="inline-flex items-center gap-2 rounded-pill bg-accent-soft px-3 py-1 text-micro font-semibold uppercase text-accent-ink">
        <span className="size-1.5 rounded-full bg-accent-ink" />
        Zone {zone} · FAR {ZONES[zone].far}
      </span>
    </header>
  )
}

export default function App() {
  const plot = useApp((s) => s.plot)
  const roadEdge = useApp((s) => s.roadEdge)
  const roadWidthM = useApp((s) => s.roadWidthM)
  const type = useApp((s) => s.type)
  const zone = useApp((s) => s.zone)
  const selected = useApp((s) => s.selected)
  // The analysis runs in a Web Worker; the map and controls never wait for it.
  const input = useMemo(() => ({ plot, roadEdge, roadWidthM, type, zone }), [plot, roadEdge, roadWidthM, type, zone])
  const result = useAnalysis(input)
  const a = result.ok ? result : null
  // while the plot is invalid (mid-edit), the 3D keeps showing the last valid result
  const lastGood = useRef(a)
  if (a) lastGood.current = a

  return (
    <div className="relative h-full w-full">
      {/* Phone: the stage takes the top 45%, the panels scroll in a sheet below. Desktop: the stage fills the screen. */}
      <div className="absolute inset-x-0 top-0 h-[45%] md:inset-0 md:h-auto">
        <Stage analysis={a ?? lastGood.current} selected={selected} roadWidth={roadWidthM} />
      </div>
      <TopBar />
      <main className="absolute inset-x-0 bottom-0 top-[45%] z-10 flex flex-col gap-3 overflow-y-auto rounded-t-card bg-canvas p-3 shadow-lift md:pointer-events-none md:inset-0 md:block md:overflow-visible md:rounded-none md:bg-transparent md:p-0 md:shadow-none">
        <InputPanel result={result} />
        <ResultsPanel result={result} />
      </main>
    </div>
  )
}
