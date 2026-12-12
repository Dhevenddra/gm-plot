---
description: Typecheck, build, deploy to Vercel production, and verify the live URL with a screenshot
---
1. `npm run typecheck && npm run build`. Fix every error before going on. Never deploy red.
2. Deploy: `npx vercel deploy --prod --yes`. If the project is not linked yet, the first run
   links it; keep the default name unless it clashes. Capture the production URL.
3. Check the live URL opens without any sign-in: `curl -sI <url>` must return 200. If Vercel
   deployment protection blocks it, tell Dhevenddra to turn it off for production (Project →
   Settings → Deployment Protection) and wait.
4. Run the `browser-check` skill against the live URL (desktop size). Look at the screenshot
   and read the console errors.
5. Put the URL on the `Live URL` line of `docs/PROGRESS.md`.
6. Reply in 2 lines: the URL and what a visitor will see now.
