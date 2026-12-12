#!/usr/bin/env node
// Claude Code status line: server-clock countdown, current milestone, model, context, cost.
import { findRoot, readStdin, state, dur } from './lib.mjs';

const C = { dim: '\x1b[2m', teal: '\x1b[36m', green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m', bold: '\x1b[1m', reset: '\x1b[0m' };

let data = {};
try { data = JSON.parse((await readStdin()) || '{}'); } catch { /* keep defaults */ }

const root = findRoot(data?.workspace?.project_dir);
const s = state(root);

const model = data?.model?.display_name || '';
const ctx = data?.context_window?.used_percentage;
const cost = data?.cost?.total_cost_usd;

const parts = [];
if (!s.started) {
  parts.push(`${C.teal}${C.bold}${s.label}${C.reset} · not started`);
} else if (s.left > 0) {
  const leftColor = s.left < 4 * 3600000 ? C.red : s.left < 12 * 3600000 ? C.yellow : C.teal;
  parts.push(`${C.teal}${C.bold}${s.label}${C.reset} ${leftColor}⏱ ${dur(s.left)} left${C.reset}`);
  if (s.current) {
    const d = s.current.due - s.now;
    parts.push(d >= 0
      ? `${d < 30 * 60000 ? C.yellow : C.green}▸ ${s.current.name} in ${dur(d)}${C.reset}`
      : `${C.red}▸ ${s.current.name} — behind ${dur(-d)}${C.reset}`);
  }
} else {
  parts.push(`${C.red}${C.bold}${s.label} deadline passed${C.reset} · late window ${s.lateLeft > 0 ? dur(s.lateLeft) : 'closed'}`);
}
if (model) parts.push(`${C.dim}${model}${C.reset}`);
if (typeof ctx === 'number') parts.push(`${ctx >= 70 ? C.yellow : C.dim}ctx ${Math.round(ctx)}%${C.reset}`);
if (typeof cost === 'number') parts.push(`${C.dim}$${cost.toFixed(2)}${C.reset}`);

process.stdout.write(parts.join(`${C.dim} · ${C.reset}`) + '\n');
