// Shared helpers for the harness scripts. Plain Node (18+), no dependencies.
import fs from 'node:fs';
import path from 'node:path';

export const TZ = 'Asia/Kolkata';

/** Find the project root: explicit hint → CLAUDE_PROJECT_DIR → walk up from cwd. */
export function findRoot(hint) {
  const candidates = [hint, process.env.CLAUDE_PROJECT_DIR, process.cwd()].filter(Boolean);
  for (const start of candidates) {
    let dir = path.resolve(start);
    for (let i = 0; i < 8; i++) {
      if (fs.existsSync(path.join(dir, '.claude', 'clock.config.json'))) return dir;
      const up = path.dirname(dir);
      if (up === dir) break;
      dir = up;
    }
  }
  return path.resolve(hint || process.env.CLAUDE_PROJECT_DIR || process.cwd());
}

export const p = (root, ...parts) => path.join(root, ...parts);

export function readJSON(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

export function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

export async function readStdin() {
  if (process.stdin.isTTY) return '';
  let s = '';
  for await (const chunk of process.stdin) s += chunk;
  return s;
}

export function config(root) {
  return readJSON(p(root, '.claude', 'clock.config.json'), { label: 'GM', durationHours: 48, milestones: [] });
}

export function clock(root) {
  return readJSON(p(root, '.claude', 'state', 'clock.json'), null);
}

/** Duration in ms → "41h12m" / "12m" / "45s". */
export function dur(ms) {
  const neg = ms < 0; ms = Math.abs(ms);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const out = h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : m > 0 ? `${m}m` : `${s}s`;
  return neg ? `-${out}` : out;
}

/** Elapsed since start as "T+hh:mm". */
export function tplus(startMs, now = Date.now()) {
  const ms = Math.max(0, now - startMs);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return `T+${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function ist(ms) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(ms)) + ' IST';
}

/** Compute clock state: time left, current milestone, ahead/behind. */
export function state(root, now = Date.now()) {
  const cfg = config(root);
  const c = clock(root);
  if (!c?.started) return { started: false, label: cfg.label };
  const start = Date.parse(c.started);
  const deadline = c.deadline ? Date.parse(c.deadline) : start + cfg.durationHours * 3600000;
  const done = new Set(c.done || []);
  const ms = cfg.milestones.map((m, i) => ({ ...m, i, due: start + m.at * 3600000, done: done.has(i) }));
  const current = ms.find(m => !m.done) || null;
  return {
    started: true, label: cfg.label, start, deadline, now,
    left: deadline - now,
    lateLeft: deadline + 24 * 3600000 - now,
    elapsed: now - start,
    current,
    behind: current ? now > current.due : false,
    milestones: ms,
  };
}

/** Redact things that must never land in a committed file. */
export function redact(text) {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/\b(?:sk-|AKIA|ghp_|gho_|github_pat_|AIza|eyJ)[A-Za-z0-9._-]{8,}/g, '[key]')
    .replace(/\b(key|token|secret|password)\s*[:=]\s*\S+/gi, '$1=[redacted]')
    .replace(/\b[0-9a-fA-F]{24,}\b/g, '[key]')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[key]')
    .replace(/\+?\d[\d\s().-]{8,}\d/g, (m) => {
      const digits = m.replace(/\D/g, '');
      const looksLikeDate = /\d{4}-\d{2}-\d{2}/.test(m);
      return digits.length >= 10 && !looksLikeDate ? '[phone]' : m;
    });
}
