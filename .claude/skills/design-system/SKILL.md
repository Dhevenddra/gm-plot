---
name: design-system
description: The product's visual language — palette, type, spacing, components, motion and the 3D look. Use for any UI work - new screens, components, styling, polish passes, empty/loading/error states.
---
# Design system

Tokens live in `design/tokens.css` (Tailwind v4 `@theme` → utilities) and `design/tokens.ts`
(for three.js and canvas). Never hard-code a colour, radius or shadow that exists as a token.

## The feeling
Calm, light and precise — a tool a property developer would trust in a client meeting. Airy
surfaces with a faint aqua tint, deep ink-navy type, one cool accent, soft depth. Content and
the model are the heroes; chrome recedes. If a screen looks busy, remove something.

## Colour roles
- **Background**: `bg-canvas` with the soft radial wash (`body` already has it). Never pure grey.
- **Surfaces**: white cards (`bg-surface`) or frosted `.glass` panels when floating over the
  canvas or 3D stage.
- **Text**: `text-ink` for primary, `text-ink-2` for secondary, `text-ink-3` only for large or
  decorative text (e.g. a light-weight second line of a headline).
- **Primary action**: solid ink pill (`bg-ink text-ink-inverse`). Secondary: `bg-surface-muted
  text-ink`. Tertiary: text button in `text-accent-ink`.
- **Accent (Aqua Splash `#85D0D1`)**: sparingly — selection, active states, highlights in the
  model, a progress fill, a tinted chip (`bg-accent-soft text-accent-ink`). At most one accent
  moment per view competing for attention. Never small accent text on white; use `accent-ink`.
- **Status**: success/danger only, always with an icon or a word. No orange, purple, pink, neon,
  or multi-colour gradients anywhere. No emoji in the product.

## Type
Manrope for everything; Doto (dot-matrix) for **hero numbers only** — the one or two key
figures on a screen (an area, a count, a score, a time). Use Doto at weight 900 and at least
2.25rem (`numeric font-black`); lighter or smaller, the dots fall apart. JetBrains Mono for code and raw data.
- Display / h1 headlines: weight 500, tight tracking. A two-tone headline works well: first line
  `text-ink`, second line `text-accent-ink` or a light (300) `text-ink-3`.
- Body 15px/1.5, weight 400–500. Labels `text-small text-ink-2`. Section labels `text-micro
  uppercase tracking-wide text-ink-2`.
- Numbers: tabular figures; units in smaller `text-ink-2` beside the value ("1,240 m²").
- Sentence case everywhere. Short labels. No exclamation marks.

## Space, shape, depth
- 4px base, mostly multiples of 8. Generous padding: cards 20–28px, page gutters 24–32px.
- Radii: cards `rounded-card` (28px), inner tiles `rounded-lg`/`rounded-md`, controls and chips
  `rounded-pill`, small icon buttons are circles.
- Depth with `shadow-soft` (resting) and `shadow-lift` (dragging, popovers). Borders are
  hairlines (`border-line`) or none. Never heavy outlines or dark drop shadows.

## Components (patterns, not a library)
- **Top bar**: frosted, floating with margin from the edges, product name left, one status chip,
  actions right as circular icon buttons (white, `shadow-soft`).
- **Panel card**: white or glass, `rounded-card`, a micro section label, a big title or hero
  number, supporting text, then actions. One primary action per card.
- **Segmented control**: pill track in `bg-surface` with `shadow-hair`; the active segment is a
  solid ink pill with white text; inactive segments `text-ink-2`; a completed step can show a
  small check.
- **Status chip**: pill, `text-micro` weight 600, tinted background (`accent-soft`, or a status
  soft colour) with a 6px dot.
- **List row**: white tile, `rounded-lg`, a 48px rounded thumbnail or icon tile on the left,
  title + meta in `text-ink-2`, trailing status (check circle) or a small ink "Next" pill.
  The current row gets a 1.5px `accent-ink` ring.
- **Metric tile**: label with a small icon, a Doto hero number with a small unit, a quiet
  caption. A dark variant (`bg-ink`, white text) may be used once per screen for emphasis.
- **Inputs**: `bg-surface-muted`, no border until focus, `rounded-md`, focus ring `shadow-focus`.
- **Icons**: one outline set (lucide-react), 1.75px stroke, 18–20px.

## Motion
150–320ms with `ease-out-soft`. Panels fade + rise 8px. Hover lifts by changing shadow, not by
scaling. Numbers may count up once on first reveal. The 3D camera eases between views; never
snaps. Respect `prefers-reduced-motion` (already handled in base styles).

## The 3D look (use `design/tokens.ts` → `scene`)
A white architectural model on a pale studio floor: clay-white matte volumes, faint ink edges,
aqua glass for windows or highlighted parts, soft contact shadows, a subtle ground grid. Hover =
accent tint, selected = accent-ink outline. Labels and measurements float as small glass
chips (drei `<Html>`), never as 3D text. Background matches the page so the canvas feels
embedded, not boxed. See the `three-scene` skill for implementation.

## States
- **First visit**: never empty. Load a sample automatically or offer one obvious "Try a sample".
- **Empty**: one line of guidance and one action, centred, with a quiet illustration or icon.
- **Loading**: skeleton shapes in `bg-surface-muted` with a slow shimmer; for 3D, a soft
  progress chip over the stage.
- **Error**: plain words on what happened and what to do, `danger` icon, a retry action.

## Responsive and accessible
Desktop first (1440×900), must not break at 1280×720 or on a phone (390×844: panels become a
bottom sheet). Text contrast at least 4.5:1 (all ink tokens pass on white and canvas). Every
control reachable by keyboard with a visible focus ring. Never use colour alone for meaning.

## Before calling UI work done
Screenshot it (`browser-check` skill) and check: one clear focal point, consistent radii, no
stray default styles, accent used at most once or twice, numbers aligned, nothing cramped.
