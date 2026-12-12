import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { FeatureCollection } from 'geojson'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

maplibregl.setWorkerUrl(workerUrl)
import { useApp } from '../state/store'
import { ORIGIN, type LngLat } from '../domain/geo'
import { color } from '../../design/tokens'

const STYLE = 'https://tiles.openfreemap.org/styles/positron'

type FC = FeatureCollection
type MLMap = maplibregl.Map
type Marker = maplibregl.Marker
type GeoJSONSource = maplibregl.GeoJSONSource

function plotFC(plot: LngLat[]): FC {
  return { type: 'FeatureCollection', features: plot.length >= 3 ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...plot, plot[0]]] } }] : [] }
}
function edgesFC(plot: LngLat[], roadEdge: number): FC {
  return {
    type: 'FeatureCollection',
    features: plot.map((a, i) => ({
      type: 'Feature',
      properties: { i, road: i === roadEdge ? 1 : 0 },
      geometry: { type: 'LineString', coordinates: [a, plot[(i + 1) % plot.length]] },
    })),
  }
}
function draftFC(d: LngLat[]): FC {
  return { type: 'FeatureCollection', features: d.length >= 2 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: d } }] : [] }
}

function vertexEl(kind: 'vertex' | 'mid'): HTMLDivElement {
  const el = document.createElement('div')
  el.className = kind === 'vertex'
    ? 'size-3.5 rounded-full border-2 border-white bg-[#0F1C2E] shadow-[0_1px_4px_rgba(15,28,46,.35)] cursor-grab'
    : 'size-2.5 rounded-full border border-[#0F1C2E]/40 bg-white/90 cursor-copy'
  return el
}

export function MapEditor() {
  const box = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MLMap | null>(null)
  const markers = useRef<Marker[]>([])
  const mids = useRef<Marker[]>([])
  const plot = useApp((s) => s.plot)
  const roadEdge = useApp((s) => s.roadEdge)
  const drawing = useApp((s) => s.drawing)
  const draft = useApp((s) => s.draft)

  // create the map once
  useEffect(() => {
    if (!box.current) return
    const map = new maplibregl.Map({
      container: box.current,
      style: STYLE,
      center: ORIGIN,
      zoom: 17.4,
      attributionControl: { compact: true },
    })
    mapRef.current = map
    map.on('load', () => {
      const s = useApp.getState()
      map.addSource('plot', { type: 'geojson', data: plotFC(s.plot) })
      map.addSource('edges', { type: 'geojson', data: edgesFC(s.plot, s.roadEdge) })
      map.addSource('draft', { type: 'geojson', data: draftFC([]) })
      map.addLayer({ id: 'plot-fill', type: 'fill', source: 'plot', paint: { 'fill-color': color.accent, 'fill-opacity': 0.28 } })
      map.addLayer({ id: 'edges-line', type: 'line', source: 'edges', paint: { 'line-color': ['case', ['==', ['get', 'road'], 1], color.accentInk, color.ink], 'line-width': ['case', ['==', ['get', 'road'], 1], 5, 1.6] } })
      map.addLayer({ id: 'edges-hit', type: 'line', source: 'edges', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 14 } })
      map.addLayer({ id: 'draft-line', type: 'line', source: 'draft', paint: { 'line-color': color.accentInk, 'line-width': 2, 'line-dasharray': [2, 1] } })
      map.on('click', 'edges-hit', (e: maplibregl.MapLayerMouseEvent) => {
        if (useApp.getState().drawing) return
        const i = e.features?.[0]?.properties?.i
        if (typeof i === 'number') useApp.getState().setRoadEdge(i)
      })
      map.on('mouseenter', 'edges-hit', () => { if (!useApp.getState().drawing) map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'edges-hit', () => { map.getCanvas().style.cursor = '' })
      map.on('click', (e: maplibregl.MapMouseEvent) => {
        if (useApp.getState().drawing) useApp.getState().addDraftPoint([e.lngLat.lng, e.lngLat.lat])
      })
      syncSources()
    })
    return () => { map.remove(); mapRef.current = null }
  }, [])

  function syncSources() {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return
    const s = useApp.getState()
    ;(map.getSource('plot') as GeoJSONSource | undefined)?.setData(plotFC(s.drawing ? [] : s.plot))
    ;(map.getSource('edges') as GeoJSONSource | undefined)?.setData(edgesFC(s.drawing ? [] : s.plot, s.roadEdge))
    ;(map.getSource('draft') as GeoJSONSource | undefined)?.setData(draftFC(s.draft))
  }

  // keep sources in sync
  useEffect(() => { syncSources() }, [plot, roadEdge, drawing, draft])

  // vertex + midpoint markers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const pts = drawing ? draft : plot
    // rebuild if the count changed
    if (markers.current.length !== pts.length) {
      markers.current.forEach((m) => m.remove())
      markers.current = pts.map((p, i) => {
        const m = new maplibregl.Marker({ element: vertexEl('vertex'), draggable: !drawing }).setLngLat(p).addTo(map)
        m.on('drag', () => { const ll = m.getLngLat(); useApp.getState().moveVertex(i, [ll.lng, ll.lat]) })
        m.getElement().addEventListener('dblclick', (ev: MouseEvent) => { ev.stopPropagation(); useApp.getState().removeVertex(i) })
        m.getElement().title = 'Drag to move · double-click to delete'
        return m
      })
    } else {
      markers.current.forEach((m, i) => m.setLngLat(pts[i]))
    }
    // midpoints: click to insert a corner
    const midPts = drawing ? [] : plot.map((a, i) => { const b = plot[(i + 1) % plot.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as LngLat })
    if (mids.current.length !== midPts.length) {
      mids.current.forEach((m) => m.remove())
      mids.current = midPts.map((p, i) => {
        const m = new maplibregl.Marker({ element: vertexEl('mid') }).setLngLat(p).addTo(map)
        m.getElement().title = 'Click to add a corner'
        m.getElement().addEventListener('click', (ev: MouseEvent) => { ev.stopPropagation(); const ll = m.getLngLat(); useApp.getState().insertVertex(i, [ll.lng, ll.lat]) })
        return m
      })
    } else {
      mids.current.forEach((m, i) => m.setLngLat(midPts[i]))
    }
  }, [plot, drawing, draft])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (drawing) { map.doubleClickZoom.disable(); map.getCanvas().style.cursor = 'crosshair' }
    else { map.doubleClickZoom.enable(); map.getCanvas().style.cursor = '' }
  }, [drawing])

  return <div ref={box} className="h-full w-full" />
}
