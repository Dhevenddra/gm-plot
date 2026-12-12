# HARNESS — how this repo works

This is the working setup for the General Machines assignment: the same scaffold → build →
ship rhythm used on every project, tightened for a 48-hour clock. It is meant to be shown.

## The pieces

| Piece | Where | What it does |
|---|---|---|
| Operating contract | `CLAUDE.md` | Rules, stack, design, file map. Loaded every session. |
| Plan | `docs/PLAN.md` | Milestones against the clock. |
| Decision log | `docs/DECISIONS.md` | Every call with context, options and reasoning (DEC-NNN). |
| Progress | `docs/PROGRESS.md` | One screen: now, done, next, risks, live URL. |
| Timeline | `docs/TIMELINE.md` | Auto-appended on every prompt with elapsed time: the thought process in order. |
| Research | `docs/research/` | One note per question, TL;DR first, sources last. |
| Transcripts | `transcripts/` | Raw session JSONL, auto-copied after every turn. `/export` adds a readable copy. |
| Statusline | `.claude/scripts/statusline.mjs` | Server-clock countdown, next milestone, ahead/behind, context %, cost. |
| Clock | `.claude/scripts/clock.mjs` | Stores the server start + deadline; milestones in `.claude/clock.config.json`. |
| Hooks | `.claude/settings.json` | SessionStart (orientation), UserPromptSubmit (timeline), Stop/SessionEnd (transcripts). |
| Commands | `.claude/commands/` | The workflow verbs, below. |
| Skills | `.claude/skills/` | design-system, three-scene, browser-check, domain (filled after the brief). |
| Subagents | `.claude/agents/` | researcher (Sonnet), reviewer (Opus). Used sparingly. |
| Design | `design/` | Tokens (CSS + TS) and the design spec. |
| MCP | `.mcp.json` | The General Machines application server. |

## The workflow verbs

| Command | When |
|---|---|
| `/session-start` | Start of every session: clock, state, plan for the session |
| `/time` | Ask their server for time left; compare with our clock |
| `/research <question>` | Domain research burst through the researcher subagent |
| `/scope` | After the brief: our reading, must/should/won't, acceptance checks |
| `/decide <call>` | Log a decision in 30 seconds |
| `/bootstrap-app` | Scaffold the app on our stack and design tokens |
| `/feature <requirement>` | Any new requirement, end to end — also the live-call command |
| `/ship` | Typecheck, build, deploy, screenshot the live URL |
| `/checkpoint` | Mid-session state flush |
| `/review` | Fresh-context review against the brief and scope |
| `/writeup` | Facts outline for the write-up (the prose is Dhevenddra's) |
| `/submit` | Pre-flight checks, final payload, submit, verify receipt |
| `/session-end` | Close out: progress, decisions, transcript |

## Credits
One main session does the work. The researcher subagent runs on Sonnet with a search budget; the
reviewer runs once on Opus. Hooks and the statusline are plain Node scripts and cost no tokens.

## Secrets
`.claude/state/` (clock + access key) and `transcripts/` are gitignored. The timeline hook
redacts emails, phone numbers and long hex strings.

## Windows notes
Hooks and the statusline are Node scripts, so they work from Git Bash or PowerShell. Hooks use
`"${CLAUDE_PROJECT_DIR}"` in quotes, so the space in "General Machines" is safe. The statusline
uses a path relative to the project root, so launch `claude` from the project folder.
