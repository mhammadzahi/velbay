/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam and others) that pages changed.
 * deploy_velbay.sh runs it after every deployment. By hand: npm run indexnow
 *   --state <file>  Send only pages whose text changed since the last successful run, and remember them there.
 *   --dry-run       Show what would be sent. Changes nothing.
 * INDEXNOW_ENDPOINT replaces the address it reports to, for tests.
 */
import { createHash } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values: { state: stateFile, 'dry-run': dryRun } } = parseArgs({ options: { state: { type: 'string' }, 'dry-run': { type: 'boolean' } } });
const site = new URL(process.env.SITE_URL || 'https://velbay.com').origin;
const key = readFileSync(new URL('../src/lib/site.ts', import.meta.url), 'utf8').match(/indexNowKey = '([^']+)'/)[1];
const get = (url) => fetch(url, { signal: AbortSignal.timeout(15_000) }).then((r) => (r.ok ? r.text() : ''), () => '');
const stop = (message) => { console.error(message); process.exit(1); };

const [live, xml] = await Promise.all([get(`${site}/${key}.txt`), get(`${site}/sitemap.xml`)]);
const pages = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (live.trim() !== key || !pages.length) stop(`${site} does not serve /${key}.txt and /sitemap.xml yet. Deploy first.`);

let before = {};
try {
  if (stateFile) before = JSON.parse(readFileSync(stateFile, 'utf8'));
} catch (e) {
  if (e.code !== 'ENOENT') console.error(`Ignoring ${stateFile}: ${e.message}`);
}

// The Markdown version is the page's text without its layout, so a design change alone sends nothing.
const now = Object.fromEntries(await Promise.all(pages.map(async (url) => {
  const { pathname } = new URL(url);
  const text = await get(`${site}${pathname === '/' ? '/index' : pathname}.md`);
  if (!text) stop(`${url} has no Markdown version. Nothing was sent.`);
  return [url, createHash('sha256').update(text).digest('hex')];
})));
const removed = Object.keys(before).filter((url) => !(url in now));
const urlList = [...pages.filter((url) => before[url] !== now[url]), ...removed];

const body = { host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList };
if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
} else if (!urlList.length) {
  console.log('No page changed. Nothing to send.');
} else {
  const res = await fetch(process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000),
  }).catch((e) => stop(`IndexNow could not be reached: ${e.message}`));
  if (!res.ok) stop(`IndexNow answered ${res.status}. The pages will be sent again next time.`);
  if (stateFile) {
    writeFileSync(`${stateFile}.tmp`, JSON.stringify(now, null, 2));
    renameSync(`${stateFile}.tmp`, stateFile);
  }
  console.log(`${urlList.length} pages sent. IndexNow answered ${res.status}.`);
}
