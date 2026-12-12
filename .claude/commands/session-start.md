---
description: Orient at the start of a session — clock, state, and the plan for this session
---
Orient quickly and cheaply, then start working.

1. Run `node .claude/scripts/clock.mjs status`.
2. Read `docs/PROGRESS.md` and the last 20 lines of `docs/TIMELINE.md`.
3. If `docs/SCOPE.md` exists, read it. If not, read `docs/BRIEF.md`.
4. Read the last 3 entries of `docs/DECISIONS.md` (grep for `## DEC-` and read from the third-last).
5. Do not scan the codebase. Open code files only when the task needs them.
6. Reply in at most 6 lines: time left, the milestone we are on (ahead/behind), where the build
   stands, what this session will do, the biggest risk.
7. Start on the first item unless it changes scope; in that case, ask once.
