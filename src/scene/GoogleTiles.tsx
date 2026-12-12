/**
 * Google Photorealistic 3D Tiles around the site (DEC-014/015/021).
 * - ReorientationPlugin puts ORIGIN at the scene origin (local frame: X west, Z north, Y up);
 *   a parent group rotated 180° about Y turns that into ours (x east, -z north).
 * - The ground level is found by raycasting the loaded tiles, then the tiles are shifted so the
 *   street sits at y = 0, where our plot, road and massing are drawn.
 * - TileFlatteningPlugin presses the existing buildings on the plot (plus a 2 m margin) flat.
 */
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { TilesRenderer } from '3d-tiles-renderer'
import {
  GLTFExtensionsPlugin,
  GoogleCloudAuthPlugin,
  ReorientationPlugin,
  TileCompressionPlugin,
  TileFlatteningPlugin,
} from '3d-tiles-renderer/plugins'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { ORIGIN } from '../domain/geo'
import { grow, type Ring } from '../domain/geom'
import { multiToShapes } from './geometry'

export const GOOGLE_KEY: string | undefined = import.meta.env.VITE_GOOGLE_MAPS_KEY || undefined

const DEG = Math.PI / 180

export interface TilesStatus {
  attributions: string
  ready: boolean
  /** the tileset itself could not be loaded (key, quota or network) */
  failed?: boolean
}

export function GoogleTiles({ plot, onStatus }: { plot: Ring; onStatus?: (s: TilesStatus) => void }) {
  const { camera, gl, invalidate } = useThree()
  const parent = useRef<THREE.Group>(null)
  const ground = useRef(0)
  const aligned = useRef(0)
  const shape = useRef<THREE.Mesh | null>(null)
  const rootLoaded = useRef(false)

  const { tiles, flatten } = useMemo(() => {
    const tiles = new TilesRenderer()
    tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: GOOGLE_KEY!, autoRefreshToken: true }))
    const draco = new DRACOLoader().setDecoderPath('/draco/')
    tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: draco }))
    tiles.registerPlugin(new TileCompressionPlugin())
    tiles.registerPlugin(new ReorientationPlugin({ lat: ORIGIN[1] * DEG, lon: ORIGIN[0] * DEG, height: 0 }))
    const flatten = new TileFlatteningPlugin()
    tiles.registerPlugin(flatten)
    return { tiles, flatten }
  }, [])

  // Flatten shape: the plot grown by 2 m, at world y = 0, expressed in the tileset's local frame.
  const syncFlatten = () => {
    const g = tiles.group
    if (!g.parent) return
    g.updateMatrixWorld(true)
    const shapes = multiToShapes(grow(plot, 2))
    if (!shapes.length) return
    const geo = new THREE.ShapeGeometry(shapes)
    geo.rotateX(-Math.PI / 2) // plan → world (x, 0, -y)
    const toLocal = g.matrixWorld.clone().invert()
    geo.applyMatrix4(toLocal)
    const dir = new THREE.Vector3(0, -1, 0).transformDirection(toLocal)
    if (shape.current) {
      flatten.deleteShape(shape.current)
      shape.current.geometry.dispose()
    }
    const mesh = new THREE.Mesh(geo)
    flatten.addShape(mesh, dir, { threshold: Infinity } as never)
    shape.current = mesh
    invalidate()
  }

  // Find street level: low percentile of downward hits on a grid around the origin.
  const alignGround = () => {
    const g = tiles.group
    const ray = new THREE.Raycaster()
    const hits: number[] = []
    for (let x = -120; x <= 120; x += 30) {
      for (let z = -120; z <= 120; z += 30) {
        ray.set(new THREE.Vector3(x, 600, z), new THREE.Vector3(0, -1, 0))
        const h = ray.intersectObject(g, true)[0]
        if (h && Math.abs(h.point.y) < 150) hits.push(h.point.y)
      }
    }
    if (hits.length < 12) return false
    hits.sort((a, b) => a - b)
    const street = hits[Math.floor(hits.length * 0.15)]
    if (Math.abs(street) > 0.3 && Math.abs(street) < 100) {
      ground.current -= street
      g.position.y -= street // relative: the plugin's own offset (Earth radius) stays
      syncFlatten()
    }
    return true
  }

  useEffect(() => {
    tiles.setCamera(camera)
    tiles.setResolutionFromRenderer(camera, gl)
    parent.current?.add(tiles.group)
    const kick = () => invalidate()
    // "ready" as soon as a dozen tile models have arrived; attributions refresh when a load batch ends
    let models = 0
    const onModel = () => {
      invalidate()
      if (++models === 12) onStatus?.({ attributions: '', ready: true })
    }
    const onLoaded = () => {
      const attr = tiles.getAttributions().map((a) => (typeof a.value === 'string' ? a.value : '')).filter(Boolean).join(' · ')
      onStatus?.({ attributions: attr, ready: true })
      invalidate()
    }
    const onRoot = () => { rootLoaded.current = true; syncFlatten() }
    const onError = () => { if (!rootLoaded.current) onStatus?.({ attributions: '', ready: false, failed: true }) }
    tiles.addEventListener('load-error', onError)
    tiles.addEventListener('needs-render', kick)
    tiles.addEventListener('needs-update', kick)
    tiles.addEventListener('load-model', onModel)
    tiles.addEventListener('load-root-tileset', onRoot)
    tiles.addEventListener('tiles-load-end', onLoaded)
    return () => {
      tiles.removeEventListener('needs-render', kick)
      tiles.removeEventListener('needs-update', kick)
      tiles.removeEventListener('load-model', onModel)
      tiles.removeEventListener('load-root-tileset', onRoot)
      tiles.removeEventListener('tiles-load-end', onLoaded)
      tiles.removeEventListener('load-error', onError)
      tiles.group.removeFromParent()
      tiles.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tiles])

  // plot edits move the flattened patch
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { syncFlatten() }, [plot])

  const lastAlign = useRef(0)
  useFrame(({ clock }) => {
    // align street level a few times while finer tiles arrive (every 1.5 s), then leave it
    const t = clock.getElapsedTime()
    if (rootLoaded.current && aligned.current < 5 && t - lastAlign.current > 1.5) {
      lastAlign.current = t
      if (alignGround()) aligned.current++
    }
    camera.updateMatrixWorld()
    tiles.setResolutionFromRenderer(camera, gl)
    tiles.update()
    // keep frames coming while tiles stream in (frameloop is "demand")
    const st = (tiles as unknown as { stats: { downloading?: number; parsing?: number } }).stats
    if ((st.downloading ?? 0) + (st.parsing ?? 0) > 0) invalidate()
  })

  return <group ref={parent} rotation={[0, Math.PI, 0]} />
}
