/**
 * Requests every public URL of the built site and checks status, content type and syntax.
 *   npm run build && npm run check:endpoints
 *   npm run check:endpoints -- https://velbay.com     (a deployed site)
 */
import { createHash } from 'node:crypto';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { serve } from './serve.mjs';

setDefaultAutoSelectFamilyAttemptTimeout(3000); // Node's 250 ms fails on far servers

const target = process.argv[2];
const { base, stop } = target ? { base: new URL(target).origin, stop() {} } : await serve(Number(process.env.PORT ?? 4397));
let failed = 0;
let passed = 0;

const need = (ok, why) => { if (!ok) throw new Error(why); };
async function check(name, path, { status = 200, type, headers, method, body, test } = {}) {
  try {
    const res = await fetch(base + path, { headers, method, body, redirect: 'manual' });
    const raw = Buffer.from(await res.arrayBuffer());
    need(res.status === status, `status ${res.status}, expected ${status}`);
    const got = res.headers.get('content-type') ?? '';
    if (type) need(got.startsWith(type), `content type "${got}", expected ${type}`);
    const text = raw.toString('utf8');
    const data = /json/.test(got) && text ? JSON.parse(text) : undefined;
    await test?.({ res, raw, text, data });
    passed++;
    console.log(`ok    ${String(res.status)}  ${name.padEnd(34)} ${got}`);
    return { text, data };
  } catch (e) {
    failed++;
    console.log(`FAIL       ${name.padEnd(34)} ${path}: ${e.message}`);
    return {};
  }
}

const LD = /<script type="application\/ld\+json">(.*?)<\/script>/s;
const front = (t) => {
  const m = t.match(/^---\n([\s\S]*?)\n---\n\n/);
  need(m, 'no frontmatter');
  for (const k of ['title', 'description', 'url', 'author', 'language']) need(new RegExp(`^${k}: \\S`, 'm').test(m[1]), `frontmatter has no ${k}`);
};
const fences = (t) => { const marks = t.match(/^\s*```.*$/gm) ?? []; need(marks.length % 2 === 0 && marks.every((m, i) => i % 2 || /```\w+/.test(m)), 'a code block has no language'); };
const md = (extra) => ({ type: 'text/markdown', test: ({ text }) => { need(/^# /m.test(text), 'no H1'); fences(text); extra?.(text); } });

// Discovery files name the public address, which need not be the one being tested.
const { text: robots } = await check('robots.txt', '/robots.txt', { type: 'text/plain', test: ({ text }) => need(!/thank-you/.test(text) && /^User-agent: \*/m.test(text) && /^Sitemap: https:\/\//m.test(text), 'needs User-agent and Sitemap') });
const site = new URL(robots?.match(/^Sitemap: (\S+)/m)?.[1] ?? 'https://velbay.com').origin;
const { text: xml } = await check('sitemap.xml', '/sitemap.xml', { type: 'application/xml', test: ({ text }) => {
  const count = (re) => text.match(re)?.length ?? 0;
  need(text.startsWith('<?xml') && count(/<url>/g) > 0 && count(/<url>/g) === count(/<\/url>/g), 'not a url set');
  need(count(/<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/g) === count(/<url>/g), 'a page has no lastmod');
} });
const pages = [...(xml ?? '').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

for (const p of pages) {
  const mdPath = p === '/' ? '/index.md' : `${p}.md`;
  await check(`page ${p}`, p, { type: 'text/html', headers: { Accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }, test: ({ res, text }) => {
    need(/\bAccept\b(?!-)/.test(res.headers.get('vary')), 'no Vary: Accept');
    for (const rel of ['api-catalog', 'describedby', 'ai-catalog', 'alternate']) need(res.headers.get('link')?.includes(`rel="${rel}"`), `Link header has no ${rel}`);
    need(text.includes(`<link rel="canonical" href="${site}${p === '/' ? '' : p}"`), 'wrong canonical');
    need(text.includes(`type="text/markdown" href="${site}${mdPath}"`), 'no link to the Markdown version');
    for (const m of ['og:title', 'og:image', 'og:url', 'twitter:card', 'twitter:image', 'article:published_time', 'author']) need(text.includes(`="${m}"`), `no ${m}`);
    const graph = JSON.parse(text.match(LD)[1])['@graph'];
    need(graph.find((n) => n['@type'] === 'WebSite').potentialAction['@type'] === 'SearchAction', 'no SearchAction');
  } });
  const file = await check(`markdown ${mdPath}`, mdPath, md(front));
  await check(`negotiated ${p}`, p, { type: 'text/markdown', headers: { Accept: 'text/markdown, text/html;q=0.9' }, test: ({ text, res }) => need(text === file.text && /\bAccept\b(?!-)/.test(res.headers.get('vary')), 'differs from the .md file') });
}
await check('HTML preferred by q', '/', { type: 'text/html', headers: { Accept: 'text/html, text/markdown;q=0.5' } });
await check('thank-you is noindex', '/thank-you', { type: 'text/html', test: ({ text }) => need(/content="noindex/.test(text), 'indexable') });
if (!target) await check('HSTS behind HTTPS', '/', { headers: { 'X-Forwarded-Proto': 'https' }, test: ({ res }) => need(/max-age=\d{8}/.test(res.headers.get('strict-transport-security')), 'no HSTS header') });
await check('unknown .md', '/no-such-page.md', { ...md(), status: 404 });
await check('unknown page', '/no-such-page', { status: 404, type: 'text/html' });
await check('old address', '/inquire', { status: 301 });

await check('llms.txt', '/llms.txt', { type: 'text/plain', test: ({ text }) => need(/^# .+\n\n> .+/.test(text) && /\]\(https:/.test(text), 'needs H1, summary and links') });
await check('llms-full.txt', '/llms-full.txt', { type: 'text/plain', test: ({ text }) => need((text.match(/^Source: https/gm) ?? []).length === pages.length, 'a page is missing') });
for (const f of ['/AGENTS.md', '/agents.md', '/auth.md', '/sitemap.md']) await check(f.slice(1), f, md());
const aiTxt = ({ text }) => need(/^Site-Name: \S/m.test(text) && /^Site-URL: https/m.test(text) && /^Training: (allow|deny)$/m.test(text), 'missing fields');
await check('ai.txt', '/ai.txt', { type: 'text/plain', test: aiTxt });
await check('ai.txt (well-known)', '/.well-known/ai.txt', { type: 'text/plain', test: aiTxt });
const key = process.env.INDEXNOW_KEY ?? (await import('node:fs')).readFileSync(new URL('../src/lib/site.ts', import.meta.url), 'utf8').match(/indexNowKey = '([^']+)'/)[1];
await check('IndexNow key', `/${key}.txt`, { type: 'text/plain', test: ({ text }) => need(text === key && /^[a-zA-Z0-9-]{8,128}$/.test(key), 'file is not the key') });
for (const [f, type, magic] of [['/icon.png', 'image/png', '89504e47'], ['/apple-touch-icon.png', 'image/png', '89504e47'], ['/favicon.ico', 'image/x-icon', '00000100'], ['/favicon.svg', 'image/svg+xml', '3c737667']])
  await check(f.slice(1), f, { type, test: ({ raw }) => need(raw.subarray(0, 4).toString('hex') === magic, 'not an image of this type') });

await check('security.txt', '/.well-known/security.txt', { type: 'text/plain', test: ({ text }) => {
  need(/^Contact: (https|mailto|tel):/m.test(text), 'no Contact');
  const left = (new Date(text.match(/^Expires: (.+)$/m)[1]) - Date.now()) / 864e5;
  need(left > 0 && left < 366, `expires in ${Math.round(left)} days`);
} });
await check('API catalog', '/.well-known/api-catalog', { type: 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', test: ({ data }) => need(data.linkset.every((l) => URL.canParse(l.anchor) && l['service-desc'][0].href), 'bad linkset') });
await check('TDMRep', '/.well-known/tdmrep.json', { type: 'application/json', test: ({ data }) => need(Array.isArray(data) && data.every((r) => r.location && [0, 1].includes(r['tdm-reservation'])), 'bad rule') });
await check('agents.json', '/.well-known/agents.json', { type: 'application/json', test: ({ data }) => need(data.specVersion === '1.0' && data.capabilities.every((c) => /^[a-z0-9-]+$/.test(c.id) && c.endpoint.startsWith('https:') && ['REST', 'MCP'].includes(c.protocol)), 'bad capability') });
await check('poppy.json', '/.well-known/poppy.json', { type: 'application/json', test: ({ data }) => need(data.protocol_version === '1.0' && data.organization.domain === new URL(site).host && data.apis.every((a) => a.url.startsWith('https:')), 'bad document') });
for (const f of ['ai-catalog', 'ard']) await check(`${f}.json`, `/.well-known/${f}.json`, { type: 'application/ai-catalog+json', test: ({ data }) => need(data.specVersion === '1.0' && data.host.displayName && data.entries.every((e) => /^urn:air:[^:]+:[^:]+(:[^:]+)?$/.test(e.identifier) && e.type && ('url' in e) !== ('data' in e) && e.representativeQueries.length >= 2 && e.representativeQueries.length <= 5), 'bad entry') });
await check('Agent Skills index', '/.well-known/agent-skills/index.json', { type: 'application/json', test: async ({ data }) => {
  need(data.$schema === 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', 'unknown $schema');
  for (const s of data.skills) {
    const raw = Buffer.from(await (await fetch(new URL(s.url, base))).arrayBuffer());
    need(`sha256:${createHash('sha256').update(raw).digest('hex')}` === s.digest, `${s.name}: digest does not match`);
    need(raw.toString().startsWith(`---\nname: ${s.name}\n`), `${s.name}: name differs`);
  }
} });
await check('SKILL.md', '/.well-known/agent-skills/velbay-property-data/SKILL.md', md());
const card = ({ data, res }) => {
  need(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/.test(data.name) && data.version && data.description.length <= 100 && data.remotes[0].type === 'streamable-http', 'bad card');
  need(res.headers.get('access-control-allow-origin') === '*' && res.headers.get('etag'), 'needs CORS and ETag');
};
const { data: cardData } = await check('MCP server card', '/mcp/server-card', { type: 'application/mcp-server-card+json', test: card });
await check('MCP server card (well-known)', '/.well-known/mcp/server-card.json', { type: 'application/mcp-server-card+json', test: card });

const { data: api } = await check('OpenAPI', '/openapi.json', { type: 'application/openapi+json', test: ({ data }) => need(/^3\.1\./.test(data.openapi) && data.info.title && data.info.version, 'not OpenAPI 3.1') });
const { data: projects } = await check('API projects', '/api/projects.json', { type: 'application/json', test: ({ data }) => need(data.projects.length > 0, 'empty') });
for (const p of projects?.projects ?? []) await check(`API ${p.id}`, new URL(p.api).pathname, { type: 'application/json', test: ({ data }) => {
  need(data.units.reduce((n, u) => n + u.homes, 0) === data.residences, 'unit counts do not add up');
  for (const u of data.units) need(u.payments.reduce((n, s) => n + s.amount, 0) === u.priceFrom, `${u.id}: payments do not add up to the price`);
} });
await check('API areas', '/api/areas.json', { type: 'application/json', test: ({ data }) => need(data.areas.length > 0, 'empty') });
await check('API search', '/api/search?q=golden+visa&limit=3', { type: 'application/json', test: ({ data }) => need(data.results.length === 3 && data.results.every((r) => r.url.startsWith(site)), 'no results') });
await check('API search without q', '/api/search', { status: 400, type: 'application/json' });
for (const path of Object.keys(api?.paths ?? {})) need(/projects|areas|search/.test(path), `OpenAPI path ${path} is not covered here`);
await check('search page', '/search', { type: 'text/html', test: ({ text }) => need(!/content="noindex/.test(text), 'should be indexable') });
await check('search results', '/search?q=payment+plan', { type: 'text/html', test: ({ text }) => need(/<h3[^>]*><a/.test(text) && /content="noindex/.test(text), 'no results, or indexable') });
await check('search as Markdown', '/search?q=visa', { ...md(front), headers: { Accept: 'text/markdown' } });

const V = '2026-07-28';
const rpc = (method, params = {}, name) => ({
  method: 'POST', type: 'application/json',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': V, 'Mcp-Method': method, ...(name && { 'Mcp-Name': name }) },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: { 'io.modelcontextprotocol/protocolVersion': V, 'io.modelcontextprotocol/clientInfo': { name: 'check', version: '1' }, 'io.modelcontextprotocol/clientCapabilities': {} } } }),
});
await check('MCP discover', '/mcp', { ...rpc('server/discover'), test: ({ data }) => {
  const info = data.result._meta['io.modelcontextprotocol/serverInfo'];
  need(info.name === cardData.name && info.version === cardData.version, 'server and card disagree');
  need(data.result.supportedVersions.every((v) => cardData.remotes[0].supportedProtocolVersions.includes(v)), `card lacks ${data.result.supportedVersions}`);
} });
await check('MCP tools/list', '/mcp', { ...rpc('tools/list'), test: ({ data }) => need(data.result.tools.length === 3, 'expected 3 tools') });
await check('MCP tools/call', '/mcp', { ...rpc('tools/call', { name: 'search_site', arguments: { query: 'service charges' } }, 'search_site'), test: ({ data }) => need(data.result.structuredContent.results.length > 0, 'no results') });
await check('MCP foreign origin', '/mcp', { ...rpc('tools/list'), headers: { ...rpc('tools/list').headers, Origin: 'https://evil.example' }, status: 403 });
for (const p of ['oauth-authorization-server', 'oauth-protected-resource', 'agent-card.json', 'acp.json', 'http-message-signatures-directory']) await check(`not published: ${p}`, `/.well-known/${p}`, { status: 404 });

stop();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
