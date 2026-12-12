---
description: Ask the General Machines server for time left and compare with our clock
---
1. Read the email and access key from `.claude/state/secrets.local.json`. Never print the key.
2. Call the general-machines `time_left` tool with them.
3. Run `node .claude/scripts/clock.mjs status`.
4. If the server's start time or deadline differs from ours by more than a minute, update ours:
   `node .claude/scripts/clock.mjs start --started <server start> --deadline <server deadline>`.
5. Reply in 3 lines: server time left, current milestone and whether we are ahead or behind,
   and the one thing to do next to stay on plan.
