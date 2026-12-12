import { useDeferredValue, useMemo } from 'react'
import { Building2 } from 'lucide-react'
import { Stage } from './scene/Stage'
import { InputPanel, ResultsPanel } from './ui/Panels'
import { useApp } from './state/store'
import { analyze } from './domain/analyze'

function TopBar() {
  return (
    <header className="glass pointer-events-auto absolute inset-x-4 top-4 z-20 flex h-14 items-center justify-between rounded-pill px-5 md:inset-x-6">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-full bg-ink text-accent">
          <Building2 size={18} strokeWidth={1.75} />
        </div>
        <span className="text-body font-semibold tracking-tight">Plot Feasibility</span>
        <span className="hidden text-small text-ink-2 sm:inline">Bangkok · Comprehensive Plan 2013 · MR 55 · MR 33</span>
      </div>
      <span className="inline-flex items-center gap-2 rounded-pill bg-accent-soft px-3 py-1 text-micro font-semibold uppercase text-accent-ink">
        <span className="size-1.5 rounded-full bg-accent-ink" />
        Zone ย.10 · FAR 8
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
  // Keep map dragging smooth: the heavy analysis follows the inputs at a lower priority.
  const input = useDeferredValue(useMemo(() => ({ plot, roadEdge, roadWidthM, type, zone }), [plot, roadEdge, roadWidthM, type, zone]))
  const result = useMemo(() => analyze(input), [input])
  const a = result.ok ? result : null

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0">
        <Stage analysis={a} selected={selected} roadWidth={input.roadWidthM} />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <TopBar />
        <InputPanel result={result} />
        <ResultsPanel a={a} />
      </div>
    </div>
  )
}
