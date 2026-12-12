#!/usr/bin/env node
// Stop / SessionEnd hook: copy the raw session transcript (and any subagent transcripts)
// into transcripts/. Cheap file copy, no tokens. transcripts/ is gitignored.
import fs from 'node:fs';
import path from 'node:path';
import { findRoot, p, readStdin } from './lib.mjs';

try {
  const input = JSON.parse((await readStdin()) || '{}');
  const src = input.transcript_path;
  if (!src || !fs.existsSync(src)) process.exit(0);
  const root = findRoot(input.cwd);
  const outDir = p(root, 'transcripts');
  fs.mkdirSync(outDir, { recursive: true });

  const id = String(input.session_id || path.basename(src, '.jsonl'));
  const started = fs.statSync(src).birthtime;
  const day = (isNaN(started) ? new Date() : started).toISOString().slice(0, 10);
  const base = `${day}_${id.slice(0, 8)}`;
  fs.copyFileSync(src, path.join(outDir, `${base}.jsonl`));

  // Subagent transcripts sit next to the main one: <dir>/<session_id>/subagents/*.jsonl
  const subDir = path.join(path.dirname(src), id, 'subagents');
  if (fs.existsSync(subDir)) {
    const dest = path.join(outDir, `${base}_subagents`);
    fs.mkdirSync(dest, { recursive: true });
    for (const f of fs.readdirSync(subDir)) {
      if (f.endsWith('.jsonl')) fs.copyFileSync(path.join(subDir, f), path.join(dest, f));
    }
  }
} catch {
  // Never block Claude because of a copy failure.
}
process.exit(0);
