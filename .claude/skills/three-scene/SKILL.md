---
name: three-scene
description: How we build 3D in the browser with three.js, react-three-fiber and drei - scene setup, lighting, materials, plan-to-3D geometry, picking, overlays, performance and testing. Use for any 3D or canvas work.
---
# 3D scenes (three.js + @react-three/fiber + @react-three/drei)

Check exact APIs with Context7 (`/pmndrs/react-three-fiber`, `/pmndrs/drei`, `/mrdoob/three.js`)
before using anything you are not sure of. Visual rules come from the `design-system` skill and
`design/tokens.ts` (`scene`).

## Conventions
- Units are **metres**. Y is up. Ground at y = 0.
- 2D plan coordinates (x, y) map to 3D as **(x, 0, -y)** — write one helper `planToWorld()` and
  use it everywhere. Keep the plan-space data model separate from three.js objects.
- Domain data lives in a zustand store; 3D components are pure views of it. Never keep the
  source of truth inside meshes.

## Canvas setup
- `<Canvas shadows dpr={[1, 2]} frameloop="demand" camera={{ position: [18, 14, 18], fov: 35 }}
  gl={{ preserveDrawingBuffer: true, antialias: true }}>` — `demand` keeps the GPU idle in a
  tool; call `invalidate()` after state changes that drive animation. `preserveDrawingBuffer`
  makes screenshots and image export work.
- Transparent canvas over the CSS background wash, or `scene.background` set to `color.canvas`.
- Controls: drei `CameraControls` (or `OrbitControls makeDefault`) with damping, polar angle
  limited so the camera never goes under the ground, distance clamped to the model's size.
- Frame the model on load and on data change (drei `Bounds` or `CameraControls.fitToBox`).

## Light and materials (the calm studio look)
- three r187+: `PCFSoftShadowMap` is removed (it falls back with a warning). Keep the default
  shadow map type and get softness from `ContactShadows` and the shadow camera size.
- `hemisphereLight` (sky `#FFFFFF`, ground `#DCE7E8`, ~0.9) + one warm-neutral
  `directionalLight` sun casting shadows (shadow map 2048, tight shadow camera around the
  model) + drei `ContactShadows` under the model + optionally a low-intensity `Environment`.
- Materials: `meshStandardMaterial` clay-white (`scene.clay`, roughness 0.9, metalness 0) for
  volumes; `scene.slab` for floors/roofs; aqua glass (`scene.glass`, `transparent`,
  `opacity` 0.45, `depthWrite={false}`) for windows or highlighted parts.
- Edges: drei `<Edges>` in ink at ~18% opacity, threshold ~15°, on every volume. This is what
  makes it read as an architectural model.
- Ground: a large plane in `scene.ground` with `receiveShadow`, plus drei `Grid` (fade with
  distance, 1 m cells, 5 m sections, ink at ~6%).

## Plan → 3D geometry
- Footprint polygons → `THREE.Shape` (holes via `shape.holes`) → `ExtrudeGeometry({ depth:
  height, bevelEnabled: false })`, rotated -90° about X so extrusion goes up.
- Walls from centre-lines: offset each segment by ±thickness/2, join corners with miter
  (clamp long miters), extrude to storey height. Openings: split wall segments at openings,
  add lintel and sill pieces rather than CSG.
- Floors stack by storey height; give each storey its own group so it can be isolated,
  exploded or hidden.
- Triangulate arbitrary polygons with `THREE.ShapeUtils` (earcut inside) — check winding order
  and remove duplicate closing points first.
- Validate inputs: drop zero-length segments, snap near-equal points (1 mm), report polygons
  that self-intersect instead of rendering garbage.

## Interaction
- Picking with R3F pointer events on meshes (`onPointerOver/Out/Down`); `e.stopPropagation()`
  so only the front object reacts; drei `useCursor` for the pointer cursor.
- Hover = accent tint; selected = accent-ink `<Outlines>` or edge colour. Selection state lives
  in the store, so the side panel and the 3D view always agree.
- Labels, dimensions and tooltips: drei `<Html>` with a small `.glass` chip,
  `distanceFactor` so it scales with zoom, `occlude` where it helps.
- Measurements: thin lines (`Line` from drei) in `scene.measure` with end ticks and an `<Html>`
  value chip in metres.

## Performance
- Reuse geometries and materials (create once, `useMemo`); dispose of what you replace.
- Many identical items → `InstancedMesh` / drei `Instances`. Many static meshes →
  merge with `BufferGeometryUtils.mergeGeometries` per material.
- No React state updates inside `useFrame`; mutate refs. Use store selectors so a hover does
  not re-render the whole scene.
- Large models: build geometry in a Web Worker when it takes more than ~50 ms.
- Target 60 fps on a mid laptop; check with drei `<Perf>` only in development.

## Export (often worth a "Should")
- Image: `gl.domElement.toDataURL('image/png')` (needs `preserveDrawingBuffer`).
- 3D: `GLTFExporter` from `three/examples/jsm/exporters/GLTFExporter.js` → `.glb` download.

## Testing
- Headless screenshots run WebGL through SwiftShader (see `browser-check`); it is slow, so set
  the camera, wait for one render (`frameloop="demand"` + `invalidate()`), then capture.
- Keep geometry builders as pure functions (plan data in → vertex/face data or `BufferGeometry`
  out) so they can be checked with small script tests without a browser.
