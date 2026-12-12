#!/usr/bin/env node
// Screenshot a URL with headless Chromium (WebGL via SwiftShader) and report console problems.
//   node .claude/scripts/shot.mjs <url> [--out shots/name.png] [--width 1440] [--height 900] [--wait 1500] [--mobile]
import fs from 'node:fs';
import path from 'node:path';
import { findRoot } from './lib.mjs';

const args = process.argv.slice(2);
const url = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a) && !a.endsWith('.png'));
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
if (!url) { console.error('Usage: shot.mjs <url> [--out file.png] [--width 1440] [--height 900] [--wait 1500] [--mobile]'); process.exit(1); }

let chromium;
try { ({ chromium } = await import('@playwright/test')); }
catch {
  try { ({ chromium } = await import('playwright')); }
  catch { console.error('Playwright is not installed. Run: npm i -D @playwright/test && npx playwright install chromium'); process.exit(1); }
}

const mobile = args.includes('--mobile');
const width = Number(opt('width', mobile ? 390 : 1440));
const height = Number(opt('height', mobile ? 844 : 900));
const wait = Number(opt('wait', 1500));
const root = findRoot();
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const out = path.resolve(root, opt('out', `shots/${stamp}${mobile ? '-mobile' : ''}.png`));
const shotsDir = path.resolve(root, 'shots');
if (!out.startsWith(shotsDir + path.sep) || !out.endsWith('.png')) { console.error('--out must be a .png inside shots/'); process.exit(1); }
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: mobile ? 2 : 1 });
const problems = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`[console.${m.type()}] ${m.text()}`); });
page.on('pageerror', e => problems.push(`[pageerror] ${e.message}`));
page.on('requestfailed', r => problems.push(`[requestfailed] ${r.url()} — ${r.failure()?.errorText}`));
page.on('response', r => { if (r.status() >= 400) problems.push(`[http ${r.status()}] ${r.url()}`); });

try {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
} catch (e) {
  problems.push(`[goto] ${e.message.split('\n')[0]}`);
}
await page.waitForTimeout(wait);
await page.screenshot({ path: out, fullPage: false });
await browser.close();

console.log(out);
if (problems.length) { console.log(`${problems.length} problem(s):`); for (const l of problems.slice(0, 40)) console.log('  ' + l); }
else console.log('No console errors.');
