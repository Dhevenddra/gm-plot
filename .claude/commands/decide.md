---
description: Log a decision in the DEC format in under a minute
argument-hint: [the call, and why if known]
---
Log this decision in `docs/DECISIONS.md`: $ARGUMENTS

- Find the highest DEC number and add the next one at the end of the file.
- Use the format at the top of the file. T+ comes from `node .claude/scripts/clock.mjs status --short`.
- Status: CONFIRMED if Dhevenddra stated the call; MADE if you are making it on the assignment's
  "make a call" rule.
- Options must be real alternatives we considered (2–3), not padding.
- If it reverses an earlier decision, add `REVISED (see DEC-NNN)` to the old entry's Status line.
- Reply with one line: `DEC-NNN — <title>`.
