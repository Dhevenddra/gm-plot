import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Edges, Grid, Html, Line, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { scene, color } from '../../design/tokens'
import type { Analysis } from '../domain/analyze'
import { centroid, inwardNormal } from '../domain/geom'
import { flatShape, planToWorld, stack } from './geometry'

function useDisposable<T extends THREE.BufferGeometry | null>(make: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps)
  useEffect(() => () => { g?.dispose() }, [g])
  return g
}

function Plot({ a }: { a: Analysis }) {
  const fill = useDisposable(() => flatShape(a.ring, 0.03), [a.ring])
  const pts = useMemo(() => [...a.ring, a.ring[0]].map(([x, y]) => planToWorld(x, y, 0.06)), [a.ring])
  return (
    <group>
      <mesh geometry={fill} receiveShadow>
        <meshStandardMaterial color={scene.slab} roughness={1} />
      </mesh>
      <Line points={pts} color={color.ink} lineWidth={1.5} />
    </group>
  )
}

function Road({ a, width }: { a: Analysis; width: number }) {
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
      <meshStandardMaterial color="#D3DCDF" roughness={1} side={THREE.DoubleSide} />
    </mesh>
  )
}

function EnvelopeVolume({ a }: { a: Analysis }) {
  const low = useDisposable(() => stack(a.envelope.low), [a.envelope])
  const high = useDisposable(() => stack(a.envelope.high), [a.envelope])
  return (
    <group>
      {low && (
        <mesh geometry={low} renderOrder={2}>
          <meshStandardMaterial color={scene.glass} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
          <Edges threshold={20} color={color.accentInk} transparent opacity={0.35} />
        </mesh>
      )}
      {high && (
        <mesh geometry={high} renderOrder={2}>
          <meshStandardMaterial color={scene.glass} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
          <Edges threshold={20} color={color.accentInk} transparent opacity={0.22} />
        </mesh>
      )}
    </group>
  )
}

function Massing({ a, id }: { a: Analysis; id: 'A' | 'B' }) {
  const d = a.designs.find((x) => x.id === id)!
  const geo = useDisposable(() => stack(d.floors.map((f) => ({ poly: f.poly, z0: f.z0, z1: f.z1 - 0.25 }))), [d])
  if (!geo) return null
  return (
    <mesh geometry={geo} castShadow receiveShadow renderOrder={1}>
      <meshStandardMaterial color={d.pass ? scene.clay : '#F3E3E4'} roughness={scene.clayRoughness} metalness={0} />
      <Edges threshold={15} color={scene.edge} transparent opacity={scene.edgeOpacity + 0.1} />
    </mesh>
  )
}

function HeightLabel({ a, id }: { a: Analysis; id: 'A' | 'B' }) {
  const d = a.designs.find((x) => x.id === id)!
  if (!d.floors.length) return null
  const top = d.floors[d.floors.length - 1]
  const [cx, cy] = centroid(top.poly[0][0])
  return (
    <Html position={planToWorld(cx, cy, top.z1 + 3)} center distanceFactor={140} zIndexRange={[5, 0]}>
      <div className="glass whitespace-nowrap rounded-pill px-2.5 py-1 text-micro font-semibold text-ink">{d.height.toFixed(1)} m</div>
    </Html>
  )
}

const INITIAL_TARGET: [number, number, number] = [4, 32, -2]

export function Stage({ analysis, selected, roadWidth }: { analysis: Analysis | null; selected: 'A' | 'B'; roadWidth: number }) {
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
    <Canvas
      shadows
      dpr={[1, 2]}
      flat
      frameloop="demand"
      camera={{ position: [150, 135, 215], fov: 35, near: 0.5, far: 5000 }}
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color={scene.ground} roughness={1} />
      </mesh>
      <Grid position={[0, 0.01, 0]} args={[600, 600]} cellSize={1} sectionSize={10} cellColor="#D9E4E6" sectionColor="#C3D1D4" cellThickness={0.4} sectionThickness={0.7} fadeDistance={420} fadeStrength={1.5} infiniteGrid />
      {analysis && (
        <>
          <Road a={analysis} width={roadWidth} />
          <Plot a={analysis} />
          <Massing a={analysis} id={selected} />
          <EnvelopeVolume a={analysis} />
          <HeightLabel a={analysis} id={selected} />
        </>
      )}
      <ContactShadows position={[c[0], 0.04, -c[1]]} scale={220} opacity={scene.contactShadow.opacity} blur={scene.contactShadow.blur} far={80} />
      <OrbitControls ref={controls} makeDefault enableDamping target={INITIAL_TARGET} maxPolarAngle={Math.PI / 2 - 0.05} minDistance={25} maxDistance={900} />
    </Canvas>
  )
}
