---
description: Take one requirement end to end — restate, plan, build, verify, ship. Also the live-call command.
argument-hint: [the requirement in one sentence]
---
Requirement: $ARGUMENTS

1. **Restate** it in one line in domain terms, and name the acceptance check that proves it.
2. **Fit**: does it change scope or contradict a DEC? If yes, log a DEC (status CONFIRMED if
   Dhevenddra asked for it) before coding.
3. **Plan**: at most 5 steps, naming the files you will touch. Prefer extending existing modules
   over new abstractions. Show the plan in 5 lines and continue unless it is risky.
4. **Build** in small steps; `npm run typecheck` after each step.
5. **Verify**: run the acceptance check. For anything visible, run the `browser-check` skill
   and look at the screenshot. For domain logic, check it against the domain skill.
6. **Ship** with `/ship` if the build is green and the live URL would improve.
7. Update `docs/PROGRESS.md` (Done/Next) and reply in 3 lines: what changed, how it was
   verified, anything left rough.
