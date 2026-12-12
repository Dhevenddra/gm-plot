---
name: browser-check
description: Look at the running app - take a screenshot with headless Chromium (WebGL included) and collect console errors. Use before calling any visual change done, after every deploy, and when debugging what the user sees.
---
# Browser check

1. Have something running: `npm run preview` (after `npm run build`, port 4173) or `npm run dev`
   (port 5173) in the background, or use the live URL.
2. Capture:
   ```
   node .claude/scripts/shot.mjs <url> [--out shots/<name>.png] [--width 1440] [--height 900] [--wait 1500] [--mobile]
   ```
   It prints the PNG path, then any console errors, page errors and failed requests.
   `--mobile` uses 390×844. The script launches Chromium with SwiftShader so WebGL renders
   headless. If Chromium is missing, run `npx playwright install chromium` once.
3. **Read the PNG** with the Read tool and actually look at it: layout, hierarchy, spacing,
   whether the 3D stage rendered (a blank stage usually means a WebGL or asset error — check
   the printed console errors first).
4. Fix what you see, then capture again. Compare before and after when polishing.
5. Keep `shots/` out of git (already ignored). Name shots by feature so before/after pairs are
   easy to find.

If the screenshot and the console disagree with what you expected, trust the screenshot.
