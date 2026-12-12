---
description: Domain research burst through the researcher subagent; writes a note in docs/research/
argument-hint: [the question to research]
---
Research question: $ARGUMENTS

1. Turn the question into a sharp brief for the `researcher` subagent: the exact question, why
   it matters for our build (one line from `docs/BRIEF.md` or `docs/SCOPE.md`), what a useful
   answer looks like, and the file to write: `docs/research/<short-kebab-slug>.md`.
2. Delegate it to the `researcher` subagent and wait for it.
3. Read only the TL;DR, Implications and Open risks sections of the note it wrote.
4. Reply in at most 8 lines: the answer, what it changes for us, and any decision it forces
   (offer to log it with `/decide`).
