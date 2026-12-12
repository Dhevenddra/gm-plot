#!/usr/bin/env node
// SessionStart hook: whatever this prints is added to Claude's context. Keep it short.
import fs from 'node:fs';
import { findRoot, p, readStdin, state, dur, tplus, ist } from './lib.mjs';

let input = {};
try { input = JSON.parse((await readStdin()) || '{}'); } catch { /* ignore */ }
const root = findRoot(input.cwd);
const s = state(root);

const out = ['[harness] General Machines assignment — read CLAUDE.md rules.'];
if (!s.started) {
  out.push('[clock] Not started. Do not call start_assignment without the warning and an explicit yes.');
} else {
  out.push(`[clock] ${tplus(s.start)} · ${s.left > 0 ? dur(s.left) + ' left (deadline ' + ist(s.deadline) + ')' : 'DEADLINE PASSED'}`);
  if (s.current) {
    const d = s.current.due - s.now;
    out.push(`[clock] Current milestone: ${s.current.name} (${d >= 0 ? 'due in ' + dur(d) : 'behind by ' + dur(-d)})`);
  }
}
try {
  const progress = fs.readFileSync(p(root, 'docs', 'PROGRESS.md'), 'utf8').split('\n').slice(0, 30).join('\n');
  out.push('[progress]\n' + progress);
} catch { /* no progress file yet */ }
out.push('[hint] Run /session-start for full orientation.');
process.stdout.write(out.join('\n') + '\n');
