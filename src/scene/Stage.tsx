import { Canvas } from '@react-three/fiber'
import { ContactShadows, Edges, Grid, OrbitControls } from '@react-three/drei'
import { scene } from '../../design/tokens'

/** Placeholder massing: a podium and a tower, to be replaced by the envelope and designs. */
function PlaceholderMassing() {
  return (
    <group>
      <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[30, 9, 22]} />
        <meshStandardMaterial color={scene.slab} roughness={scene.clayRoughness} metalness={0} />
        <Edges threshold={15} color={scene.edge} transparent opacity={scene.edgeOpacity} />
      </mesh>
      <mesh position={[-3, 9 + 24, -1]} castShadow receiveShadow>
        <boxGeometry args={[16, 48, 14]} />
        <meshStandardMaterial color={scene.clay} roughness={scene.clayRoughness} metalness={0} />
        <Edges threshold={15} color={scene.edge} transparent opacity={scene.edgeOpacity} />
      </mesh>
    </group>
  )
}

export function Stage() {
  const { light } = scene
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      flat
      frameloop="demand"
      camera={{ position: [95, 70, 120], fov: 35, near: 0.5, far: 5000 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
    >
      <color attach="background" args={[scene.background]} />
      <hemisphereLight args={[light.hemiSky, light.hemiGround, light.hemiIntensity * 1.6]} />
      <directionalLight
        position={[light.sunPosition[0] * 6, light.sunPosition[1] * 6, light.sunPosition[2] * 6]}
        color={light.sun}
        intensity={light.sunIntensity * 1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-far={300}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color={scene.ground} roughness={1} />
      </mesh>
      <Grid
        position={[0, 0.01, 0]}
        args={[400, 400]}
        cellSize={1}
        sectionSize={5}
        cellColor={scene.gridLine}
        sectionColor={scene.gridLine}
        cellThickness={0.5}
        sectionThickness={0.8}
        fadeDistance={260}
        fadeStrength={1.5}
        infiniteGrid
      />
      <PlaceholderMassing />
      <ContactShadows
        position={[0, 0.02, 0]}
        scale={120}
        opacity={scene.contactShadow.opacity}
        blur={scene.contactShadow.blur}
        far={scene.contactShadow.far * 5}
      />
      <OrbitControls
        makeDefault
        enableDamping
        target={[-12, 14, 0]}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={20}
        maxDistance={600}
      />
    </Canvas>
  )
}
