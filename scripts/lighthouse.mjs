/**
 * Runs Lighthouse on every page of the production build, on mobile and desktop, and reports medians.
 *   npm run build && npm run lighthouse
 *   npm run lighthouse -- --runs 1 --only /projects --form mobile
 *   npm run lighthouse -- --url https://velbay.com     (the live site, where the analytics tags really load)
 * Needs the lighthouse command: npm i -g lighthouse, or set LIGHTHOUSE_BIN.
 * Runs one at a time on purpose. Parallel runs share the CPU and lower each other's scores.
 */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { promisify, parseArgs } from 'node:util';
import { serve } from './serve.mjs';

const { values: opt } = parseArgs({ options: { runs: { type: 'string', default: '3' }, only: { type: 'string', default: '' }, form: { type: 'string', default: 'mobile,desktop' }, out: { type: 'string', default: '.lighthouse' }, url: { type: 'string' } } });
const run = promisify(execFile);
const beside = join(dirname(process.execPath), 'lighthouse');
const bin = process.env.LIGHTHOUSE_BIN ?? (existsSync(beside) ? beside : 'lighthouse');
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const { base, stop } = opt.url ? { base: new URL(opt.url).origin, stop() {} } : await serve(Number(process.env.PORT ?? 4396));
await mkdir(opt.out, { recursive: true });
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname), '/search', '/thank-you'].filter((p) => (opt.only === '/' ? p === '/' : p.startsWith(opt.only)));

let below = 0;
const rows = [];
for (const form of opt.form.split(',')) {
  for (const page of pages) {
    const reports = [];
    for (let i = 0; i < Number(opt.runs); i++) {
      const file = join(opt.out, `${form}${page === '/' ? '-home' : page.replaceAll('/', '-')}-${i + 1}.json`);
      const args = [base + page, '--quiet', '--output=json', `--output-path=${file}`, `--chrome-flags=--headless=new --enable-features=WebMCP ${process.env.CHROME_FLAGS ?? ''}` /* without WebMCP its audits are skipped */, ...(form === 'desktop' ? ['--preset=desktop'] : [])];
      try {
        await run(bin, args, { maxBuffer: 1 << 26 });
      } catch {
        await run(bin, args, { maxBuffer: 1 << 26 }); // Chrome sometimes fails to start; a second failure is real
      }
      reports.push(JSON.parse(await readFile(file, 'utf8')));
    }
    const scores = Object.fromEntries(Object.entries(reports[0].categories).map(([id, c]) => [c.title, Math.round(median(reports.map((r) => r.categories[id].score)) * 100)]));
    const value = (id) => median(reports.map((r) => r.audits[id].numericValue));
    rows.push({ page, form, ...scores, 'LCP s': +(value('largest-contentful-paint') / 1000).toFixed(2), 'TBT ms': Math.round(value('total-blocking-time')), CLS: +value('cumulative-layout-shift').toFixed(3) });
    const short = Object.entries(scores).filter(([, s]) => s < 100);
    console.log(`${form.padEnd(8)}${page.padEnd(36)}${Object.values(scores).join(' ')}${short.length ? `   below 100: ${short.map(([t]) => t).join(', ')}` : ''}`);
    if (short.length) {
      below++;
      const worst = reports.at(-1);
      for (const c of Object.values(worst.categories)) for (const ref of c.auditRefs) {
        const a = worst.audits[ref.id];
        if (ref.weight && a.score !== null && a.score < 0.995) console.log(`          ${c.title}: ${a.id} ${a.score} ${a.displayValue ?? ''}`);
      }
    }
  }
}
stop();
await writeFile(join(opt.out, 'summary.json'), JSON.stringify(rows, null, 2));
console.table(rows);
console.log(`Median of ${opt.runs}. Full reports are in ${opt.out}/. ${below ? `${below} of ${rows.length} are below 100 somewhere.` : 'Everything is 100.'}`);
process.exit(below ? 1 : 0);
