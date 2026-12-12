import { useEffect, useMemo, useRef, useState } from 'react'
import { CircleAlert, Loader2 } from 'lucide-react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Grid, Html, Line, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { scene, color } from '../../design/tokens'
import type { Analysis } from '../domain/analyze'
import { centroid, inwardNormal } from '../domain/geom'
import { flatShape, mergeRuns, outlines, planToWorld, stack } from './geometry'
import { GOOGLE_KEY, GoogleTiles, type TilesStatus } from './GoogleTiles'

function useDisposable<T extends THREE.BufferGeometry | null>(make: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps)
  useEffect(() => () => { g?.dispose() }, [g])
  return g
}

function Plot({ a, fill: showFill = true }: { a: Analysis; fill?: boolean }) {
  const fill = useDisposable(() => flatShape(a.ring, 0.03), [a.ring])
  const pts = useMemo(() => [...a.ring, a.ring[0]].map(([x, y]) => planToWorld(x, y, 0.06)), [a.ring])
  return (
    <group>
      {showFill && (
        <mesh geometry={fill} receiveShadow>
          <meshStandardMaterial color={scene.slab} roughness={1} />
        </mesh>
      )}
      <Line points={pts} color={showFill ? color.ink : '#FFFFFF'} lineWidth={showFill ? 1.5 : 2.5} />
    </group>
  )
}

function Road({ a, width, overlay = false }: { a: Analysis; width: number; overlay?: boolean }) {
  const geo = useDisposable(() => {
    const p = a.ring[a.roadEdge], q = a.ring[(a.roadEdge + 1) % a.ring.length]
    const n = inwardNormal(a.ring, a.roadEdge)
    const ux = q[0] - p[0], uy = q[1] - p[1]
    const L = Math.hypot(ux, uy) || 1
    const ext = 30 // extend the road beyond the plot
    const ex = (ux / L) * ext, ey = (uy / L) * ext
    const r: [number, number][] = [
      [p[0] - ex, p[1] - ey], [q[0] + ex, q[1] + ey],
      [q[0] + ex - n[0] * width, q[1] + ey - n[1] * width], [p[0] - ex - n[0] * width, p[1] - ey - n[1] * width],
    ]
    return flatShape(r, 0.02)
  }, [a.ring, a.roadEdge, width])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color={overlay ? color.accent : '#D3DCDF'} roughness={1} side={THREE.DoubleSide} transparent={overlay} opacity={overlay ? 0.35 : 1} depthWrite={!overlay} />
    </mesh>
  )
}

function EnvelopeVolume({ a }: { a: Analysis }) {
  const lowParts = useMemo(() => mergeRuns(a.envelope.low), [a.envelope])
  const highParts = useMemo(() => mergeRuns(a.envelope.high), [a.envelope])
  const low = useDisposable(() => stack(lowParts), [lowParts])
  const high = useDisposable(() => stack(highParts), [highParts])
  const lowEdges = useDisposable(() => outlines(lowParts), [lowParts])
  const highEdges = useDisposable(() => outlines(highParts), [highParts])
  return (
    <group>
      {low && (
        <mesh geometry={low} renderOrder={2}>
          <meshStandardMaterial color={scene.glass} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      <lineSegments geometry={lowEdges} renderOrder={3}>
        <lineBasicMaterial color={color.accentInk} transparent opacity={0.35} depthWrite={false} />
      </lineSegments>
      {high && (
        <mesh geometry={high} renderOrder={2}>
          <meshStandardMaterial color={scene.glass} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      <lineSegments geometry={highEdges} renderOrder={3}>
        <lineBasicMaterial color={color.accentInk} transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

function Massing({ a, id }: { a: Analysis; id: 'A' | 'B' }) {
  const d = a.designs.find((x) => x.id === id)!
  const parts = useMemo(() => d.floors.map((f) => ({ poly: f.poly, z0: f.z0, z1: f.z1 - 0.25 })), [d])
  const geo = useDisposable(() => stack(parts), [parts])
  const edges = useDisposable(() => outlines(parts, 15), [parts])
  if (!geo) return null
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow renderOrder={1}>
        <meshStandardMaterial color={d.pass ? scene.clay : '#F3E3E4'} roughness={scene.clayRoughness} metalness={0} />
      </mesh>
      <lineSegments geometry={edges} renderOrder={1}>
        <lineBasicMaterial color={scene.edge} transparent opacity={scene.edgeOpacity + 0.1} />
      </lineSegments>
    </group>
  )
}

function HeightLabel({ a, id }: { a: Analysis; id: 'A' | 'B' }) {
  const d = a.designs.find((x) => x.id === id)!
  // stays mounted (drei <Html> unmounting mid-render throws removeChild); hidden when nothing is built
  const top = d.floors[d.floors.length - 1]
  const [cx, cy] = top ? centroid(top.poly[0][0]) : [0, 0]
  return (
    <Html position={planToWorld(cx, cy, top ? top.z1 + 3 : 0)} center distanceFactor={140} zIndexRange={[5, 0]}>
      <div className={`glass whitespace-nowrap rounded-pill px-2.5 py-1 text-micro font-semibold text-ink ${top ? '' : 'hidden'}`}>{d.height.toFixed(1)} m</div>
    </Html>
  )
}

const INITIAL_TARGET: [number, number, number] = [2, 42, -2]

export function Stage({ analysis, selected, roadWidth }: { analysis: Analysis | null; selected: 'A' | 'B'; roadWidth: number }) {
  const [site3d, setSite3d] = useState(!!GOOGLE_KEY)
  const [tilesStatus, setTilesStatus] = useState<TilesStatus | null>(null)
  const [tilesFailed, setTilesFailed] = useState(false)
  const onTiles = (st: TilesStatus) => {
    if (st.failed) { setTilesFailed(true); setSite3d(false); setTilesStatus(null) } else setTilesStatus(st)
  }
  const chooseView = (v: boolean) => { setSite3d(v); if (v) { setTilesStatus(null); setTilesFailed(false) } }
  const { light } = scene
  const controls = useRef<OrbitControlsImpl>(null)
  const c = analysis ? centroid(analysis.ring) : ([0, 0] as [number, number])
  const maxH = analysis?.envelope.maxHeight ?? 60
  const target = useMemo(() => planToWorld(c[0], c[1], Math.min(40, maxH * 0.35)), [c[0], c[1], maxH])
  const first = useRef(true)
  useEffect(() => {
    const ctl = controls.current
    if (!ctl || !analysis) return
    const delta = target.clone().sub(ctl.target)
    delta.y = 0 // follow the plot in plan only; a road-width change must not move the camera
    if (first.current) {
      first.current = false
    } else if (delta.length() > 25) {
      // keep the orbit centre on the plot when it moves far
      ctl.target.copy(target)
      ctl.object.position.add(delta)
      ctl.update()
    }
  }, [target, analysis, maxH])

  return (
    <div className="relative h-full w-full">
    <Canvas
      shadows
      dpr={[1, 2]}
      flat
      frameloop="demand"
      camera={{ position: [175, 150, 255], fov: 35, near: 0.5, far: 5000 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
    >
      <color attach="background" args={[scene.background]} />
      <hemisphereLight args={[light.hemiSky, light.hemiGround, light.hemiIntensity * 1.6]} />
      <directionalLight
        position={[c[0] + 60, 120, -c[1] + 45]}
        color={light.sun}
        intensity={light.sunIntensity * 1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-camera-far={400}
      />
      {site3d && analysis && <GoogleTiles plot={analysis.ring} onStatus={onTiles} />}
      {!site3d && (
      <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color={scene.ground} roughness={1} />
      </mesh>
      <Grid position={[0, 0.01, 0]} args={[600, 600]} cellSize={1} sectionSize={10} cellColor="#D9E4E6" sectionColor="#C3D1D4" cellThickness={0.4} sectionThickness={0.7} fadeDistance={420} fadeStrength={1.5} infiniteGrid />
      </>
      )}
      {analysis && (
        <>
          <Road a={analysis} width={roadWidth} overlay={site3d} />
          <Plot a={analysis} fill={!site3d} />
          <Massing a={analysis} id={selected} />
          <EnvelopeVolume a={analysis} />
          <HeightLabel a={analysis} id={selected} />
        </>
      )}
      {!site3d && <ContactShadows position={[c[0], 0.04, -c[1]]} scale={220} opacity={scene.contactShadow.opacity} blur={scene.contactShadow.blur} far={80} />}
      <OrbitControls ref={controls} makeDefault enableDamping target={INITIAL_TARGET} maxPolarAngle={Math.PI / 2 - 0.05} minDistance={25} maxDistance={900} />
    </Canvas>
      {site3d && !tilesStatus?.ready && (
        <div role="status" className="glass pointer-events-none absolute left-1/2 top-20 z-10 flex -translate-x-1/2 items-center gap-2 rounded-pill px-3 py-1.5 text-small text-ink md:top-24">
          <Loader2 size={14} strokeWidth={1.75} className="animate-spin text-accent-ink motion-reduce:animate-none" /> Loading the 3D city
        </div>
      )}
      {tilesFailed && (
        <div role="alert" className="glass pointer-events-auto absolute left-1/2 top-20 z-10 flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-pill py-1.5 pl-3 pr-1.5 text-small text-ink md:top-24">
          <CircleAlert size={14} strokeWidth={1.75} className="shrink-0 text-danger" />
          <span>The real-site 3D could not load, so this is the plain model.</span>
          <button type="button" onClick={() => chooseView(true)} className="rounded-pill bg-ink px-3 py-1 text-micro font-semibold text-ink-inverse">Retry</button>
        </div>
      )}
      {GOOGLE_KEY && (
        <div role="radiogroup" aria-label="3D view" className="pointer-events-auto absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-pill bg-surface/90 p-1 shadow-soft backdrop-blur">
          {[{ v: true, label: 'Real site' }, { v: false, label: 'Plain' }].map((o) => (
            <button key={o.label} type="button" role="radio" aria-checked={site3d === o.v} onClick={() => chooseView(o.v)}
              className={`rounded-pill px-3 py-1 text-small font-medium transition-colors duration-150 ${site3d === o.v ? 'bg-ink text-ink-inverse' : 'text-ink-2 hover:text-ink'}`}>
              {o.label}
            </button>
          ))}
        </div>
      )}
      {site3d && (
        <div className="pointer-events-none absolute bottom-1 left-1/2 z-10 max-w-[40%] -translate-x-1/2 truncate text-center text-[10px] text-white [text-shadow:0_1px_2px_rgba(0,0,0,.6)]">
          Google{tilesStatus?.attributions ? ` · ${tilesStatus.attributions}` : ''}
        </div>
      )}
    </div>
  )
}
