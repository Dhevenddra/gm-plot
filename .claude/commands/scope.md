---
description: Turn the brief and research into docs/SCOPE.md — our reading, must/should/won't, acceptance checks
model: opus
effort: high
---
Write `docs/SCOPE.md` from `docs/BRIEF.md`, the notes in `docs/research/` and
`.claude/skills/domain/SKILL.md`. Keep it to about one and a half screens.

Sections:
1. **The problem in our words** (3–4 lines) and **who uses it** (role, moment, what they need).
2. **The wow moment**: the one interaction a reviewer should remember after 30 seconds.
3. **Must** (the vertical slice; at most 5 items) · **Should** · **Could** · **Won't (and why)**.
4. **Acceptance checks**: concrete, testable statements, including domain-correctness checks.
5. **Inputs and sample data**: what the user brings, what we ship as a demo so first visit works.
6. **Architecture sketch**: modules, data flow, where the 3D (if any) fits; 10 lines max.
7. **Risks** with a fallback for each.
8. **Every ambiguity in the brief** with the call we are making (each becomes a DEC entry).
9. **Milestone fit**: map Must/Should onto `docs/PLAN.md`; say what gets cut if we slip.

Then log the calls from section 8 with `/decide`-style entries (status MADE), show Dhevenddra
a 10-line summary, and ask him to confirm or change it. Do not start building until he confirms.
