# PLAN — the 48 hours

Server clock: 48h from `start_assignment`. The server started us at **Sat 12 Dec, 12:52 IST**
(07:22 UTC); deadline **Mon 14 Dec, 12:52 IST**. The statusline reads the real start time from
`.claude/state/clock.json`; milestones live in `.claude/clock.config.json`.

Monday is a work day. **Our real target is a solid v1 submitted Sunday night**, with Monday
morning as a buffer for one more improved resubmission (the latest submission is the one read).

| T+ | Wall clock (IST) | Milestone | Done when |
|---|---|---|---|
| 0:45 | Sat 13:37 | Brief digested | `docs/BRIEF.md` saved verbatim, clock set, first questions listed |
| 3:30 | Sat 16:22 | Domain researched, scope locked | `docs/research/*` written, domain skill filled, `docs/SCOPE.md` agreed, DECs logged |
| 5:30 | Sat 18:22 | Skeleton live | App shell on-brand, deployed, live URL in PROGRESS |
| 11:00 | Sat 23:52 | Vertical slice | Core input → core output works end to end on the live URL, however rough |
| — | Sun 00:22–07:22 | **Sleep** | Non-negotiable. A rested Sunday beats four tired hours. |
| 18:30 | Sun 07:22 | Sleep ends — Sunday build | |
| 25:00 | Sun 13:52 | Feature complete | Every must-have in SCOPE works; should-haves started |
| 29:00 | Sun 17:52 | Polish pass | Design pass, empty/loading/error states, sample data, mobile sanity |
| 32:00 | Sun 20:52 | Write-up facts + review | `/writeup` outline done, `reviewer` pass done and fixes made |
| 34:00 | Sun 22:52 | **v1 submitted** | Receipt ID saved in PROGRESS |
| 43:00 | Mon 07:52 | Buffer closes | Optional improved resubmission before work |
| 48:00 | Mon 12:52 | Server deadline | (24h late window exists, but it is recorded — we do not use it) |

## Rules of thumb
- Behind a milestone by more than an hour → cut scope (log a DEC), do not cut sleep.
- The "wow" moment of the tool should exist by the vertical slice, even if ugly.
- Deploy at every milestone. The live URL must never be broken for long.
- Any new idea after T+22 goes to SCOPE "Later" unless it takes under 30 minutes.
