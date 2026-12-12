---
description: Scaffold the app at the repo root on our stack and design tokens, then make the first deploy
---
Scaffold the product app at the repo root without touching the harness files.

1. Create a Vite React + TypeScript project in a temporary folder (`_scaffold/`), then move its
   files to the repo root. Do not overwrite `CLAUDE.md`, `README.md` if present, `docs/`,
   `design/`, `.claude/`, `.mcp.json`, `.gitignore` (merge Vite's ignores into ours instead).
   Delete `_scaffold/` afterwards.
2. Install:
   - deps: `three @react-three/fiber @react-three/drei zustand lucide-react @fontsource-variable/manrope @fontsource-variable/doto @fontsource-variable/jetbrains-mono`
   - dev: `tailwindcss @tailwindcss/vite @types/three @playwright/test`
   Check current APIs with Context7 if anything fails to wire up.
3. Wire Tailwind v4 through `@tailwindcss/vite`. In `src/index.css`:
   `@import "tailwindcss";` then `@import "../design/tokens.css";`. Import the three font
   packages in `src/main.tsx`. Add `"design"` to the `include` list of `tsconfig.app.json` so
   `design/tokens.ts` can be imported from `src/`.
4. Build the app shell from the `design-system` skill:
   - full-viewport background (`bg-canvas` with the soft wash), frosted top bar with product name
     placeholder and a status chip, a main stage area, a floating side panel (card) for controls.
   - If the brief needs 3D: a `<Canvas>` stage set up per the `three-scene` skill (studio light,
     contact shadows, ground, orbit controls, demand frameloop) with one placeholder massing box.
   - Remove all Vite demo content, logos and default styles.
5. Scripts in `package.json`: `dev`, `build`, `preview`, `typecheck` (`tsc -b`).
6. Run `npm run typecheck && npm run build`. Fix everything.
7. Run the `browser-check` skill on `npm run preview` and look at the screenshot.
8. Log the scaffold in `docs/DECISIONS.md` only if you deviated from DEC-001; then run `/ship`.
