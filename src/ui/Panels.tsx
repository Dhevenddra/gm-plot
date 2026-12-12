import { Check, CircleAlert, Pencil, RotateCcw, X } from 'lucide-react'
import { useApp } from '../state/store'
import type { Analysis, AnalysisResult } from '../domain/analyze'
import type { Design } from '../domain/designs'
import { toRaiNganWah } from '../domain/geo'
import { fmt, int, TYPES, type BuildingType } from '../domain/rules'
import { MapEditor } from './MapEditor'

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-micro uppercase tracking-wide text-ink-2">{children}</p>
)

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-pill bg-surface-muted p-1 shadow-hair">
      {options.map((o) => (
        <button key={o.v} type="button" onClick={() => onChange(o.v)}
          className={`flex-1 rounded-pill px-3 py-1.5 text-small font-medium transition-colors duration-150 ${value === o.v ? 'bg-ink text-ink-inverse' : 'text-ink-2 hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function InputPanel({ result }: { result: AnalysisResult }) {
  const s = useApp()
  const area = result.ok ? result.plotArea : 0
  const rnw = toRaiNganWah(area)
  return (
    <aside className="pointer-events-auto absolute bottom-4 left-4 top-22 z-10 flex w-[360px] flex-col gap-4 overflow-y-auto rounded-card bg-surface p-5 shadow-soft md:left-6">
      <div>
        <Label>Site · Soi Sukhumvit 3 · zone ย.10 (assumed)</Label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-h3 font-medium tabular-nums">{int(area)} m²</span>
          <span className="text-small text-ink-2">{rnw.text} rai-ngan-wah</span>
        </div>
      </div>
      <div className="relative h-[280px] overflow-hidden rounded-lg">
        <MapEditor />
        {s.drawing && (
          <div className="glass absolute inset-x-2 top-2 flex items-center justify-between rounded-pill px-3 py-1.5 text-small">
            <span>Click corners · {s.draft.length} placed</span>
            <span className="flex gap-1">
              <button type="button" onClick={s.finishDrawing} disabled={s.draft.length < 3} className="rounded-pill bg-ink px-3 py-1 text-micro font-semibold text-ink-inverse disabled:opacity-40">Finish</button>
              <button type="button" onClick={s.cancelDrawing} aria-label="Cancel drawing" className="rounded-full bg-surface p-1"><X size={14} /></button>
            </span>
          </div>
        )}
      </div>
      <p className="-mt-2 text-small text-ink-2">Drag corners · click a mid-point to add one · double-click a corner to delete · <span className="font-medium text-accent-ink">click an edge to set the road</span>.</p>
      <div className="flex gap-2">
        <button type="button" onClick={s.startDrawing} className="flex items-center gap-1.5 rounded-pill bg-surface-muted px-3 py-1.5 text-small font-medium text-ink hover:shadow-soft"><Pencil size={14} /> Draw new plot</button>
        <button type="button" onClick={s.resetDemo} className="flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-small font-medium text-accent-ink"><RotateCcw size={14} /> Demo plot</button>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <Label>Road right-of-way</Label>
          <span className="text-small font-semibold tabular-nums">{fmt(s.roadWidthM)} m</span>
        </div>
        <input type="range" min={3} max={40} step={0.5} value={s.roadWidthM} onChange={(e) => s.setRoadWidth(Number(e.target.value))} className="mt-2 w-full accent-[#1F7A7F]" aria-label="Road width in metres" />
        <p className="text-small text-ink-2">Road on edge {s.roadEdge + 1} of {s.plot.length}{result.ok ? ` · frontage ${fmt(result.frontage)} m` : ''}</p>
      </div>

      <div>
        <Label>Building type</Label>
        <div className="mt-2">
          <Segmented<BuildingType> value={s.type} onChange={s.setType} options={[{ v: 'condo', label: TYPES.condo.label }, { v: 'office', label: TYPES.office.label }]} />
        </div>
      </div>

      {!result.ok && (
        <div className="flex items-start gap-2 rounded-lg bg-danger-soft p-3 text-small text-danger"><CircleAlert size={16} className="mt-0.5 shrink-0" />{result.error}</div>
      )}
    </aside>
  )
}

function CheckRow({ c }: { c: Design['checklist'][number] }) {
  return (
    <li className="flex items-start gap-2 py-1.5">
      <span className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${c.pass ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
        {c.pass ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2 text-small"><span className="font-medium">{c.label}</span><span className="shrink-0 tabular-nums text-ink-2">{c.actual}</span></div>
        <div className="text-micro text-ink-2">{c.required} · {c.clause}</div>
      </div>
    </li>
  )
}

function DesignCard({ d, selected, onSelect }: { d: Design; selected: boolean; onSelect: () => void }) {
  return (
    <div onClick={onSelect} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={`cursor-pointer rounded-lg bg-surface-muted p-4 transition-shadow duration-200 ${selected ? 'ring-[1.5px] ring-accent-ink' : 'hover:shadow-soft'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-micro uppercase tracking-wide text-ink-2">Design {d.id}</p>
          <p className="text-body font-semibold">{d.name}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-micro font-semibold ${d.pass ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
          {d.pass ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}{d.pass ? 'Passes' : 'Fails'}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="numeric text-[2.25rem] font-black leading-none">{int(d.gfa)}</span>
        <span className="text-small text-ink-2">m² floor area</span>
      </div>
      <p className="mt-1 text-small text-ink-2">{d.summary} · FAR {d.farUsed.toFixed(2)} · open space {int(d.open)} m²</p>
      {d.note && <p className="mt-2 text-small text-danger">{d.note}</p>}
      {selected && (
        <>
          <ul className="mt-3 divide-y divide-line border-t border-line">{d.checklist.map((c) => <CheckRow key={c.id} c={c} />)}</ul>
          {d.floors.length > 0 && (
            <p className="mt-2 text-micro text-ink-2">
              Floor areas: {d.floors.map((f) => int(f.area)).join(' + ')} = {int(d.gfa)} m² · ÷ plot = FAR {d.farUsed.toFixed(2)}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export function ResultsPanel({ a }: { a: Analysis | null }) {
  const selected = useApp((s) => s.selected)
  const select = useApp((s) => s.select)
  if (!a) return null
  return (
    <aside className="pointer-events-auto absolute bottom-4 right-4 top-22 z-10 flex w-[380px] flex-col gap-4 overflow-y-auto rounded-card bg-surface p-5 shadow-soft md:right-6">
      <div>
        <Label>What's allowed</Label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="numeric text-[2.5rem] font-black leading-none">{int(a.rules.maxGfa)}</span>
          <span className="text-small text-ink-2">m² max floor area</span>
        </div>
        <p className="mt-1 text-small text-ink-2">Envelope up to {fmt(a.envelope.maxHeight)} m · computed in {a.ms.toFixed(0)} ms</p>
      </div>
      <ul className="divide-y divide-line">
        {a.rules.rows.map((r) => (
          <li key={r.id} className="py-2">
            <div className="flex justify-between gap-3 text-small"><span className="text-ink-2">{r.label}</span><span className="text-right font-medium">{r.value}</span></div>
            <div className="text-micro text-ink-2">{r.clause}{r.note ? ` · ${r.note}` : ''}</div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <Label>Concept designs</Label>
        {a.designs.map((d) => <DesignCard key={d.id} d={d} selected={selected === d.id} onSelect={() => select(d.id)} />)}
      </div>
    </aside>
  )
}
