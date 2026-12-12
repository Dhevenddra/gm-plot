---
description: Mid-session flush — update progress and add a timeline checkpoint, then suggest /compact
argument-hint: [optional note]
---
1. Update `docs/PROGRESS.md` (Now / Done / Next / Risks / Live URL). Keep it one screen.
2. Append to `docs/TIMELINE.md`:
   `- ◆ T+hh:mm checkpoint — $ARGUMENTS` (or a one-line summary if no note was given;
   T+ from `node .claude/scripts/clock.mjs status --short`).
3. Log any unlogged decisions in `docs/DECISIONS.md`.
4. If the current milestone's "Done when" in `docs/PLAN.md` is met, mark it:
   `node .claude/scripts/clock.mjs done`.
5. Say in one line whether we are ahead of or behind the current milestone, and suggest
   `/compact` if context use is above ~60%.
