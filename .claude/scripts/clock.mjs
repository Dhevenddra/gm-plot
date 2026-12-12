#!/usr/bin/env node
// Our copy of the server clock + milestones.
//   node .claude/scripts/clock.mjs start --started <ISO> [--deadline <ISO>]
//   node .claude/scripts/clock.mjs status [--short] [--json]
//   node .claude/scripts/clock.mjs done [<milestone number>]   (default: the current one)
//   node .claude/scripts/clock.mjs undo <milestone number>
import { findRoot, p, clock, config, writeJSON, state, dur, tplus, ist } from './lib.mjs';

const root = findRoot();
const file = p(root, '.claude', 'state', 'clock.json');
const [cmd = 'status', ...rest] = process.argv.slice(2);
const arg = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };
const has = (name) => rest.includes(`--${name}`);

function fail(msg) { console.error(msg); process.exit(1); }

if (cmd === 'start') {
  const started = arg('started');
  if (!started || isNaN(Date.parse(started))) fail('Usage: clock.mjs start --started <ISO time> [--deadline <ISO time>]');
  const deadlineArg = arg('deadline');
  if (deadlineArg && isNaN(Date.parse(deadlineArg))) fail('Deadline is not a valid ISO time.');
  const hours = config(root).durationHours;
  const deadline = deadlineArg || new Date(Date.parse(started) + hours * 3600000).toISOString();
  const prev = clock(root) || {};
  writeJSON(file, { ...prev, started: new Date(Date.parse(started)).toISOString(), deadline: new Date(Date.parse(deadline)).toISOString(), done: prev.done || [] });
  const s = state(root);
  console.log(`Clock set. Started ${ist(s.start)} · deadline ${ist(s.deadline)} · ${dur(s.left)} left.`);
  process.exit(0);
}

if (cmd === 'done' || cmd === 'undo') {
  const c = clock(root);
  if (!c?.started) fail('Clock not started.');
  const s = state(root);
  const n = rest[0] !== undefined ? Number(rest[0]) : s.current?.i;
  if (n === undefined || isNaN(n) || !s.milestones[n]) fail('No such milestone.');
  const done = new Set(c.done || []);
  cmd === 'done' ? done.add(n) : done.delete(n);
  writeJSON(file, { ...c, done: [...done].sort((a, b) => a - b) });
  const m = s.milestones[n];
  const delta = Date.now() - m.due;
  console.log(`${cmd === 'done' ? 'Done' : 'Reopened'}: ${m.name} (${delta > 0 ? dur(delta) + ' late' : dur(-delta) + ' early'}).`);
  process.exit(0);
}

if (cmd === 'status') {
  const s = state(root);
  if (has('json')) { console.log(JSON.stringify(s, null, 2)); process.exit(0); }
  if (!s.started) { console.log(has('short') ? 'pre' : 'Clock not started.'); process.exit(0); }
  if (has('short')) { console.log(tplus(s.start)); process.exit(0); }
  const lines = [];
  if (s.left > 0) lines.push(`${tplus(s.start)} · ${dur(s.left)} left · deadline ${ist(s.deadline)}`);
  else lines.push(`${tplus(s.start)} · DEADLINE PASSED · late window ${s.lateLeft > 0 ? dur(s.lateLeft) + ' left' : 'closed'}`);
  if (s.current) {
    const d = s.current.due - s.now;
    lines.push(`Current milestone: ${s.current.name} — due ${ist(s.current.due)} (${d >= 0 ? 'in ' + dur(d) : 'BEHIND by ' + dur(-d)})`);
  } else lines.push('All milestones done.');
  for (const m of s.milestones) lines.push(`  ${m.done ? '✓' : m === s.current ? '▸' : ' '} T+${String(m.at).padStart(4)}h  ${m.name}`);
  console.log(lines.join('\n'));
  process.exit(0);
}

fail(`Unknown command: ${cmd}`);
