# PROMPTS — the prompt book

Ready prompts for each phase. Paste them as they are, or adapt them in your own words. The
transcripts go to General Machines, so every message should be a clear, complete instruction.
Slash commands do most of the heavy lifting; these prompts frame each phase.

---

## 0 · Before 16:00 (you, not Claude)
- `node -v` is 20+ · `git --version` works · `claude update` done
- `npx vercel login` done (or Vercel connected some other way) · `gh auth status` OK
- `npx playwright install chromium` done (used for screenshot checks)
- Ready to hand over: email to use, phone with country code, current city, LinkedIn URL,
  GitHub URL, public résumé link, Bangalore/hybrid answer
- A blank Google Doc for the write-up, already set to "anyone with the link can view"
- Open a terminal in `C:\Dev\projects\General Machines`, run `claude`, approve the project MCP
  server **general-machines** if asked, run `/mcp` to see it connected, and check the
  statusline shows `GM · not started`

---

## 1 · Start (first message of the first session)
```
We're applying for General Machines' Founding Team Engineer, Generalist role. This folder is
our working harness; CLAUDE.md is the operating contract. Use the general-machines MCP server:
call get_assignment with no arguments and tell me, in five lines or fewer, what the rules are.
Then show me their start warning word for word and wait for my yes. Ask me for the name and
email to start with. Do not start anything before I say yes.
```

## 2 · Right after the clock starts
```
The clock is running. Save the full brief verbatim to docs/BRIEF.md. Save the access key only
to .claude/state/secrets.local.json, never anywhere else. Run
`node .claude/scripts/clock.mjs start --started <server start time> --deadline <server deadline>`
with the exact times the server gave. Then give me a 10-line read of the brief: what we are
building, the submission parts, the hard constraints, and the three biggest unknowns we will
have to decide ourselves. Log anything we already know as DEC entries.
```

## 3 · Research the domain
```
/research <the core domain question from the brief>
```
Then, if a second angle is needed (data formats, standards, existing tools):
```
/research <second question>
```
Then:
```
Fill .claude/skills/domain/SKILL.md from the research notes: glossary, units, the rules that
matter, data formats, sample data we can use, and the checks that tell us our output is right.
```

## 4 · Lock the scope
```
/scope
```
Read it properly, push back on anything, then confirm with something like:
```
Scope confirmed with these changes: <changes>. Log them as decisions and start /bootstrap-app.
```

## 5 · Skeleton live
```
/bootstrap-app
```
```
/ship
```

## 6 · Vertical slice
```
Build the vertical slice from docs/SCOPE.md: the smallest path from the core input to the core
output, working end to end on the live URL. Rough UI is fine. Use the domain skill for the
logic and check the result against its correctness checks. Ship it when it works.
```

## 7 · Every feature after that
```
/feature <the requirement in one sentence>
```

## 8 · Polish
```
Polish pass against the design-system skill: hierarchy, spacing, empty, loading and error
states, sample data so a first-time visitor sees value in ten seconds, keyboard and mobile
sanity. Screenshot before and after, then ship.
```

## 9 · Review, write-up, submit
```
/review
```
```
/writeup
```
(write the doc yourself from `docs/writeup/OUTLINE.md`, then:)
```
Check my write-up at <doc link> against the brief's required parts and our records. Flag only
missing parts and factual errors. Do not rewrite my sentences.
```
```
/submit
```

## Session rhythm
- Start of every new session: `/session-start`
- Every ~2 hours or at a milestone: `/checkpoint`, then `/compact` if context is over ~60%
- End of a session: `/session-end`, then type `/export` and save into `transcripts/`
