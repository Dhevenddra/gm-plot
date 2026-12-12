import { Building2, Layers, MapPin, Share2 } from 'lucide-react'
import { Stage } from './scene/Stage'

function TopBar() {
  return (
    <header className="glass pointer-events-auto absolute inset-x-4 top-4 z-20 flex h-14 items-center justify-between rounded-pill px-5 md:inset-x-6">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-full bg-ink text-accent">
          <Building2 size={18} strokeWidth={1.75} />
        </div>
        <span className="text-body font-semibold tracking-tight">Plot Feasibility</span>
        <span className="hidden text-small text-ink-2 sm:inline">Bangkok · Comprehensive Plan 2013</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-pill bg-accent-soft px-3 py-1 text-micro font-semibold uppercase text-accent-ink">
          <span className="size-1.5 rounded-full bg-accent-ink" />
          Zone ย.10
        </span>
        <button
          type="button"
          aria-label="Share"
          className="flex size-9 items-center justify-center rounded-full bg-surface text-ink shadow-soft transition-shadow duration-200 ease-out-soft hover:shadow-lift"
        >
          <Share2 size={18} strokeWidth={1.75} />
        </button>
      </div>
    </header>
  )
}

function ControlPanel() {
  return (
    <aside className="pointer-events-auto absolute bottom-4 left-4 top-22 z-10 flex w-[340px] flex-col gap-5 overflow-y-auto rounded-card bg-surface p-6 shadow-soft md:left-6">
      <div>
        <p className="text-micro uppercase tracking-wide text-ink-2">Site</p>
        <h1 className="mt-1 text-h3 font-medium">Sukhumvit demo plot</h1>
        <p className="mt-1 text-small text-ink-2">Draw a plot, mark the road it faces, pick a building type.</p>
      </div>
      <div className="rounded-lg bg-surface-muted p-4">
        <div className="flex items-center gap-2 text-small text-ink-2">
          <Layers size={16} strokeWidth={1.75} />
          Max floor area
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="numeric text-[2.5rem] font-black leading-none">16,000</span>
          <span className="text-small text-ink-2">m²</span>
        </div>
        <p className="mt-2 text-small text-ink-2">FAR 8 × 2,000 m² plot · placeholder</p>
      </div>
      <div className="flex items-center gap-2 text-small text-ink-2">
        <MapPin size={16} strokeWidth={1.75} />
        Map and plot editor arrive in the next step.
      </div>
    </aside>
  )
}

export default function App() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0">
        <Stage />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <TopBar />
        <ControlPanel />
      </div>
    </div>
  )
}
