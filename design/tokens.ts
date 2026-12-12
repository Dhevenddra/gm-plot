/**
 * Design tokens for code that cannot read CSS variables (three.js materials, canvas drawing).
 * Keep in sync with design/tokens.css.
 */
export const color = {
  canvas: '#F3F8F8',
  canvasDeep: '#E7F1F2',
  surface: '#FFFFFF',
  ink: '#0F1C2E',
  ink2: '#5B6878',
  ink3: '#8A95A3',
  accent: '#85D0D1',      // Aqua Splash
  accentSoft: '#E2F3F3',
  accentInk: '#1F7A7F',
  accentDeep: '#16696E',
  success: '#23875F',
  danger: '#C9373C',
} as const;

/** The 3D look: a white architectural model with aqua glass, lit like a calm studio. */
export const scene = {
  background: color.canvas,     // or render transparent over the CSS wash
  ground: '#EDF4F4',
  gridLine: '#0F1C2E',          // use at ~6% opacity
  gridOpacity: 0.06,
  clay: '#F7F8F8',              // massing / walls
  clayRoughness: 0.9,
  slab: '#E9EEF0',              // floors, roofs, secondary volumes
  edge: '#0F1C2E',              // outlines, ~18% opacity
  edgeOpacity: 0.18,
  glass: color.accent,          // windows, highlighted volumes
  glassOpacity: 0.45,
  hover: color.accent,
  selected: color.accentInk,
  measure: color.ink2,
  light: {
    hemiSky: '#FFFFFF',
    hemiGround: '#DCE7E8',
    hemiIntensity: 0.9,
    sun: '#FFF9F2',
    sunIntensity: 1.6,
    sunPosition: [8, 14, 6] as [number, number, number],
  },
  contactShadow: { opacity: 0.35, blur: 2.5, far: 12 },
} as const;

export const motion = {
  fast: 0.15,
  base: 0.22,
  slow: 0.32,
  easeOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
} as const;
