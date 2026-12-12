---
description: Fresh-context review against the brief, scope and submission rules (reviewer subagent)
---
1. Make sure the latest build is deployed (check `docs/PROGRESS.md` for the live URL).
2. Delegate to the `reviewer` subagent with: the live URL, and the paths `docs/BRIEF.md`,
   `docs/SCOPE.md`, `docs/DECISIONS.md`, `.claude/skills/domain/SKILL.md`.
3. When it returns, sort its findings into: fix now (under ~30 min and visible), fix if time,
   leave (with a reason). Show that list to Dhevenddra in at most 12 lines.
4. After he agrees, fix the "fix now" items with the `/feature` steps and `/ship`.
