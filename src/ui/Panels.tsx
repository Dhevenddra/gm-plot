import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, Pencil, RotateCcw, X } from 'lucide-react'
import { useApp } from '../state/store'
import type { Analysis, AnalysisResult } from '../domain/analyze'
import type { Design } from '../domain/designs'
import { toRaiNganWah } from '../domain/geo'
import { fmt, int, TYPES, ZONES, type BuildingType, type ZoneCode } from '../domain/rules'
import { MapEditor } from './MapEditor'

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-micro uppercase tracking-wide text-ink-2">{children}</p>
)

/** Desktop: a floating card. Phone: a plain section inside the bottom sheet. */
const PANEL =
  'pointer-events-auto relative flex w-full flex-col gap-5 rounded-card bg-surface p-5 shadow-soft ' +
  'md:absolute md:bottom-4 md:top-22 md:z-10 md:overflow-y-auto md:p-6'

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: React.ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-pill bg-surface-muted p-1 shadow-hair">
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-pill px-3 py-1.5 text-small font-medium transition-colors duration-150 ${value === o.v ? 'bg-ink text-ink-inverse' : 'text-ink-2 hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

const IconButton = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-label={label} title={label} onClick={onClick}
    className="flex size-7 items-center justify-center rounded-full bg-surface-muted text-ink transition-shadow duration-150 hover:shadow-soft">
    {children}
  </button>
)

export function InputPanel({ result }: { result: AnalysisResult }) {
  const s = useApp()
  const area = result.ok ? result.plotArea : 0
  const rnw = toRaiNganWah(area)
  const n = s.plot.length
  return (
    <aside aria-label="Plot and inputs" className={`${PANEL} md:left-6 md:w-[360px]`}>
      <div>
        <h1 className="text-h2 font-medium">What can you build <span className="font-light text-ink-3">on this plot?</span></h1>
        <p className="mt-1.5 text-small text-ink-2">Draw a plot and pick the road it faces. The rules, the 3D envelope and two concept designs update as you go.</p>
      </div>

      <div>
        <Label>Site · Soi Sukhumvit 3, Bangkok</Label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-h3 font-medium tabular-nums">{result.ok ? `${int(area)} m²` : '—'}</span>
          {result.ok && <span className="text-small text-ink-2">{rnw.text} rai-ngan-wah</span>}
        </div>
      </div>

      <div className="-mt-1 flex flex-col gap-2">
        <div className="relative h-[240px] shrink-0 overflow-hidden rounded-lg shadow-hair md:h-[260px]">
          <MapEditor />
          {s.drawing && (
            <div className="glass absolute inset-x-2 top-2 flex items-center justify-between rounded-pill py-1.5 pl-3 pr-1.5 text-small">
              <span>Click each corner · {s.draft.length} placed</span>
              <span className="flex gap-1">
                <button type="button" onClick={s.finishDrawing} disabled={s.draft.length < 3} className="rounded-pill bg-ink px-3 py-1 text-micro font-semibold text-ink-inverse disabled:opacity-40">Finish</button>
                <button type="button" onClick={s.cancelDrawing} aria-label="Cancel drawing" className="flex size-6 items-center justify-center rounded-full bg-surface"><X size={14} /></button>
              </span>
            </div>
          )}
        </div>
        <p className="text-small text-ink-2">Drag a corner · click a mid-point to add one · double-click to delete · <span className="font-medium text-accent-ink">click an edge to make it the road</span></p>
        <div className="flex gap-2">
          <button type="button" onClick={s.startDrawing} className="flex items-center gap-1.5 rounded-pill bg-surface-muted px-3 py-1.5 text-small font-medium text-ink transition-shadow duration-150 hover:shadow-soft"><Pencil size={14} strokeWidth={1.75} /> Draw a new plot</button>
          <button type="button" onClick={s.resetDemo} className="flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-small font-medium text-accent-ink"><RotateCcw size={14} strokeWidth={1.75} /> Sample plot</button>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <Label><label htmlFor="road-width">Road right-of-way</label></Label>
          <span className="text-small font-semibold tabular-nums">{fmt(s.roadWidthM)} m</span>
        </div>
        <input id="road-width" type="range" min={3} max={40} step={0.5} value={s.roadWidthM} onChange={(e) => s.setRoadWidth(Number(e.target.value))}
          className="mt-2 w-full accent-[#1F7A7F]" />
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-small text-ink-2">Road on edge {s.roadEdge + 1} of {n}{result.ok ? ` · frontage ${fmt(result.frontage)} m` : ''}</p>
          <span className="flex gap-1">
            <IconButton label="Previous edge as road" onClick={() => s.setRoadEdge((s.roadEdge - 1 + n) % n)}><ChevronLeft size={16} strokeWidth={1.75} /></IconButton>
            <IconButton label="Next edge as road" onClick={() => s.setRoadEdge((s.roadEdge + 1) % n)}><ChevronRight size={16} strokeWidth={1.75} /></IconButton>
          </span>
        </div>
      </div>

      <div>
        <Label>Zone (Bangkok Comprehensive Plan 2013)</Label>
        <div className="mt-2">
          <Segmented<ZoneCode> label="Zone" value={s.zone} onChange={s.setZone}
            options={(['พ.5', 'ย.10'] as ZoneCode[]).map((z) => ({ v: z, label: <>{z}<span className="font-normal opacity-70">· FAR {ZONES[z].far}</span></> }))} />
        </div>
        <p className="mt-1.5 text-small text-ink-2">{ZONES[s.zone].name}{s.zone === 'พ.5' ? ' · the sample lot’s zone on the 2013 plan map' : ''}</p>
      </div>

      <div>
        <Label>Building type</Label>
        <div className="mt-2">
          <Segmented<BuildingType> label="Building type" value={s.type} onChange={s.setType} options={[{ v: 'condo', label: TYPES.condo.label }, { v: 'office', label: TYPES.office.label }]} />
        </div>
      </div>
    </aside>
  )
}

function CheckRow({ c }: { c: Design['checklist'][number] }) {
  return (
    <li className="flex items-start gap-2.5 py-2">
      <span className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${c.pass ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
        {c.pass ? <Check size={11} strokeWidth={3} aria-label="Pass" /> : <X size={11} strokeWidth={3} aria-label="Fail" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3 text-small"><span className="font-medium">{c.label}</span><span className="shrink-0 text-right tabular-nums text-ink-2">{c.actual}</span></div>
        <div className="text-micro text-ink-2">{c.required} · {c.clause}</div>
      </div>
    </li>
  )
}

const PassChip = ({ pass }: { pass: boolean }) => (
  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-1 text-micro font-semibold ${pass ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
    {pass ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}{pass ? 'Passes' : 'Fails'}
  </span>
)

function DesignDetail({ d }: { d: Design }) {
  return (
    <section aria-label={`Design ${d.id}`} className="rounded-lg bg-surface-muted p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-micro uppercase tracking-wide text-ink-2">Design {d.id}</p>
          <p className="text-body font-semibold">{d.name}</p>
        </div>
        <PassChip pass={d.pass} />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="numeric text-[2.25rem] font-black leading-none">{int(d.gfa)}</span>
        <span className="text-small text-ink-2">m² floor area</span>
      </div>
      <p className="mt-1.5 text-small text-ink-2">{d.summary} · FAR {d.farUsed.toFixed(2)} · open space {int(d.open)} m²</p>
      {d.note && (
        <p className={`mt-2 flex items-start gap-1.5 text-small ${d.pass ? 'text-ink-2' : 'text-danger'}`}>
          {!d.pass && <CircleAlert size={14} strokeWidth={1.75} className="mt-0.5 shrink-0" />}{d.note}
        </p>
      )}
      <ul className="mt-3 divide-y divide-line border-t border-line">{d.checklist.map((c) => <CheckRow key={c.id} c={c} />)}</ul>
      {d.floors.length > 0 && (
        <details className="group mt-2 text-micro text-ink-2">
          <summary className="flex cursor-pointer list-none items-center gap-1 py-1 font-medium hover:text-ink">
            <ChevronDown size={12} className="transition-transform duration-150 group-open:rotate-180" /> How the floor area adds up
          </summary>
          <p className="mt-1 leading-relaxed">{d.floors.map((f) => int(f.area)).join(' + ')} = {int(d.gfa)} m² · ÷ plot = FAR {d.farUsed.toFixed(2)}</p>
        </details>
      )}
    </section>
  )
}

export function ResultsPanel({ result }: { result: AnalysisResult }) {
  const selected = useApp((s) => s.selected)
  const select = useApp((s) => s.select)
  const resetDemo = useApp((s) => s.resetDemo)

  if (!result.ok) {
    return (
      <aside aria-label="Results" className={`${PANEL} md:right-6 md:w-[380px]`}>
        <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger"><CircleAlert size={22} strokeWidth={1.75} /></span>
          <p className="text-body font-semibold">This plot can't be checked yet</p>
          <p className="text-small text-ink-2">{result.error}</p>
          <button type="button" onClick={resetDemo} className="mt-1 flex items-center gap-1.5 rounded-pill bg-ink px-4 py-2 text-small font-medium text-ink-inverse"><RotateCcw size={14} strokeWidth={1.75} /> Back to the sample plot</button>
        </div>
      </aside>
    )
  }

  const a: Analysis = result
  const d = a.designs.find((x) => x.id === selected) ?? a.designs[0]
  return (
    <aside aria-label="Results" className={`${PANEL} md:right-6 md:w-[380px]`}>
      <div>
        <Label>What the rules allow</Label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="numeric text-[2.5rem] font-black leading-none">{int(a.rules.maxGfa)}</span>
          <span className="text-small text-ink-2">m² max floor area</span>
        </div>
        <p className="mt-1.5 text-small text-ink-2">FAR {fmt(a.rules.zone.far)} × {int(a.plotArea)} m² plot · envelope up to {fmt(a.envelope.maxHeight)} m</p>
      </div>

      <div className="flex flex-col gap-3">
        <Label>Concept designs</Label>
        <Segmented<'A' | 'B'> label="Concept design" value={d.id} onChange={select}
          options={a.designs.map((x) => ({
            v: x.id,
            label: (
              <>
                {x.pass ? <Check size={13} strokeWidth={2.5} aria-hidden /> : <X size={13} strokeWidth={2.5} aria-hidden />}
                {x.name}
                <span className="sr-only">{x.pass ? ' (passes)' : ' (fails)'}</span>
              </>
            ),
          }))} />
        <DesignDetail d={d} />
      </div>

      <details open className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xs">
          <Label>Rules that apply</Label>
          <ChevronDown size={14} className="text-ink-2 transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <ul className="mt-2 divide-y divide-line">
          {a.rules.rows.map((r) => (
            <li key={r.id} className="py-2">
              <div className="flex justify-between gap-3 text-small"><span className="text-ink-2">{r.label}</span><span className="text-right font-medium">{r.value}</span></div>
              <div className="text-micro text-ink-2">{r.clause}{r.note ? ` · ${r.note}` : ''}</div>
            </li>
          ))}
        </ul>
      </details>
    </aside>
  )
}
