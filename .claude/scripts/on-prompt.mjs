#!/usr/bin/env node
// UserPromptSubmit hook: append one redacted line per prompt to docs/TIMELINE.md.
// Prints nothing (stdout from this hook would be added to Claude's context).
import fs from 'node:fs';
import { findRoot, p, readStdin, state, tplus, ist, redact } from './lib.mjs';

try {
  const input = JSON.parse((await readStdin()) || '{}');
  const prompt = String(input.prompt || '').trim();
  if (!prompt) process.exit(0);
  const root = findRoot(input.cwd);
  const s = state(root);
  const now = Date.now();
  const stamp = s.started ? `${tplus(s.start, now)} (${ist(now)})` : `pre (${ist(now)})`;
  let line = redact(prompt.replace(/\s+/g, ' '));
  if (line.length > 180) line = line.slice(0, 177) + '…';
  const file = p(root, 'docs', 'TIMELINE.md');
  fs.mkdirSync(p(root, 'docs'), { recursive: true });
  fs.appendFileSync(file, `- ${stamp} — ${line}\n`);
} catch {
  // Never block a prompt because of the timeline.
}
process.exit(0);
