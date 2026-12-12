# CLAUDE.md — operating contract

## What this is
A 48-hour build for General Machines' **Founding Team Engineer, Generalist** assignment.
Deliverable: one working tool that runs in a browser, plus one submission doc.
The brief, verbatim, lives in `docs/BRIEF.md`. Our scope lives in `docs/SCOPE.md`.
I work with **Dhevenddra** (the candidate). He decides; I build, research and keep the record.

## Hard rules (from the assignment — never bend these)
1. The 48-hour clock runs on their server and cannot be paused. Always know the time left
   (statusline, `/time`). Every plan is a plan against the clock.
2. They answer no questions. When something is ambiguous: make a sensible call, log it with
   `/decide`, keep moving. Never stall waiting for an answer that will not come.
3. Never call `start_assignment` until Dhevenddra has read their warning, shown word for word,
   and said yes in this conversation.
4. The access key is private. It lives only in `.claude/state/secrets.local.json` (gitignored).
   Never put it in code, docs, commits, commit messages, the repo or the live site.
5. Never invent candidate details (email, phone, links, city). Ask for anything missing.
6. The write-up is Dhevenddra's own words. I gather facts and structure (`/writeup`); he writes.
   I may check his draft for factual errors and missing parts. I do not rewrite it.
7. Submit before the deadline. Resubmitting is allowed and the latest one is read, so submit a
   solid v1 early and improve after.

## How we work
- **Vertical slice first.** Ugly but working end to end, then deepen, then polish.
- **Deploy early, deploy often.** A live URL exists within the first few hours (`/ship`).
- **Write down every call.** Each non-trivial choice gets a DEC entry in `docs/DECISIONS.md`.
  The decision log is the spine of the write-up and of the live walkthrough.
- **Look before saying done.** Anything visual is checked with the `browser-check` skill
  (screenshot + console errors) before it is reported finished.
- **Small, reversible steps.** Typecheck and build after each meaningful change.
- **One main session does the work.** Subagents only where they pay: `researcher` for domain
  research bursts, `reviewer` once before submitting (or when asked).
- **Domain first, then code.** After the brief arrives, research the domain (`/research`) and
  fill `.claude/skills/domain/SKILL.md` before writing domain logic.

## Context and credit economy
- Grep before reading; read only the part of a file you need; never re-read unchanged files.
- Keep replies short. Long output belongs in files, not chat.
- `/checkpoint` at milestones, then `/compact` if context is above ~60%.
- Model guide: planning, scope lock and hard geometry or algorithms → Opus, high effort.
  Bulk UI and wiring → Sonnet. Research subagent → Sonnet. Reviewer → Opus, once.

## Stack (DEC-001 — change only with a new DEC entry)
Vite + React + TypeScript · Tailwind v4 themed from `design/tokens.css` · three.js through
@react-three/fiber + @react-three/drei · zustand for state · Vercel for hosting.
Client-side first. Pull in by need: `pdfjs-dist` (PDF drawings), `dxf-parser` (CAD),
`web-ifc` (BIM/IFC), `earcut` (polygon triangulation). If server-side AI is unavoidable:
one serverless route, hard spend cap, keys never in client code. App lives at the repo root.

## Design (DEC-002)
Follow the `design-system` skill for every UI change. Tokens: `design/tokens.css` and
`design/tokens.ts`. Ink-navy primary, Aqua Splash (#85D0D1) accent used sparingly.
No orange, purple, pink or neon gradients. No emoji in the product UI.

## File map
- `docs/BRIEF.md` brief, verbatim · `docs/SCOPE.md` our scope · `docs/PLAN.md` milestones
- `docs/DECISIONS.md` append-only DEC log · `docs/PROGRESS.md` one screen, overwritten
- `docs/TIMELINE.md` appended by a hook on every prompt (do not hand-edit except checkpoints)
- `docs/research/` research notes · `docs/writeup/` write-up outline and his draft
- `design/` tokens and the design spec · `transcripts/` raw session transcripts (auto-saved)
- `.claude/state/` clock + secrets (gitignored) · `.claude/scripts/` hooks, statusline, tools

## Commands
`/session-start` `/session-end` `/checkpoint` `/time` `/scope` `/research` `/decide`
`/bootstrap-app` `/feature` `/ship` `/review` `/writeup` `/submit` — details in each file under
`.claude/commands/`.
