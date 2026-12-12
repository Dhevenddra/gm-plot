---
description: Close the session — progress, decisions, timeline checkpoint, commit, transcript reminder
---
1. Overwrite `docs/PROGRESS.md` (one screen): Phase, Live URL, Repo, Receipt, Now, Done, Next
   (max 5, ordered), Risks.
2. Check every decision made in this session has a DEC entry in `docs/DECISIONS.md`. Add any
   that are missing, with honest status (CONFIRMED or MADE).
3. Append one line to `docs/TIMELINE.md`:
   `- ◆ T+hh:mm checkpoint — <what changed this session, one line>`
   (get T+ from `node .claude/scripts/clock.mjs status --short`).
4. If the current milestone's "Done when" in `docs/PLAN.md` is met, run
   `node .claude/scripts/clock.mjs done`.
5. If this is a git repo: stage and commit with a clear message. Never commit
   `.claude/state/` or `transcripts/`. Do not push unless asked.
6. End with exactly this reminder: "Raw transcript is saved. Type `/export` and save it into
   `transcripts/` for a readable copy."
