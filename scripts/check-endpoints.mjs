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
    need(/GTM-[A-Z0-9]+/.test(text) && text.includes('www.clarity.ms/tag/'), 'no analytics');
    need(text.includes('id="cookie-choices" hidden') && text.includes('data-cookie-settings') && text.includes('href="/privacy"'), 'no cookie banner or privacy link');
    const graph = JSON.parse(text.match(LD)[1])['@graph'];
    need(graph.find((n) => n['@type'] === 'WebSite').potentialAction['@type'] === 'SearchAction', 'no SearchAction');
  } });
  const file = await check(`markdown ${mdPath}`, mdPath, md(front));
  await check(`negotiated ${p}`, p, { type: 'text/markdown', headers: { Accept: 'text/markdown, text/html;q=0.9' }, test: ({ text, res }) => need(text === file.text && /\bAccept\b(?!-)/.test(res.headers.get('vary')), 'differs from the .md file') });
}
const posts = pages.filter((p) => p.startsWith('/blog/'));
const hrefs = (html) => new Set([...html.matchAll(/href="([^"#]*)/g)].map((m) => m[1]));
const linked = new Set();
for (const p of pages.filter((p) => !p.startsWith('/blog'))) for (const h of hrefs(await (await fetch(base + p)).text())) linked.add(h);
await check('blog lists every article', '/blog', { test: ({ text }) => need(posts.length > 0 && posts.every((p) => hrefs(text).has(p)), 'an article is missing') });
for (const p of posts) await check(`article ${p}`, p, { test: ({ text }) => {
  const graph = JSON.parse(text.match(LD)[1])['@graph'];
  const post = graph.find((n) => n['@type'] === 'BlogPosting');
  need(post?.headline && post.author.name && post.datePublished && post.dateModified && post.image.startsWith(site) && post.citation.length > 1, 'BlogPosting is incomplete');
  need(graph.find((n) => n['@type'] === 'BreadcrumbList')?.itemListElement.length === 3, 'no breadcrumbs');
  need(text.includes(`By ${post.author.name}`) && text.includes('href="#enquire"') && text.includes('id="enquire"') && text.includes('id="sources"'), 'no byline, enquiry button or sources');
  need(linked.has(p) && [...hrefs(text)].some((h) => /^\/(projects|guides|neighborhoods|investor-guide)/.test(h)), 'not linked both ways');
} });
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
for (const [f, type, magic] of [['/icon.png', 'image/png', '89504e47'], ['/apple-touch-icon.png', 'image/png', '89504e47'], ['/apple-icon.png', 'image/png', '89504e47'], ['/favicon.ico', 'image/x-icon', '00000100'], ['/favicon.svg', 'image/svg+xml', '3c737667']])
  await check(f.slice(1), f, { type, test: ({ raw }) => need(raw.subarray(0, 4).toString('hex') === magic, 'not an image of this type') });
await check('apple-icon is apple-touch-icon', '/apple-icon.png', { test: async ({ raw }) => need(raw.equals(Buffer.from(await (await fetch(`${base}/apple-touch-icon.png`)).arrayBuffer())), 'images differ') });

await check('security.txt', '/.well-known/security.txt', { type: 'text/plain', test: ({ text }) => {
  need(/^Contact: (https|mailto|tel):/m.test(text), 'no Contact');
  const left = (new Date(text.match(/^Expires: (.+)$/m)[1]) - Date.now()) / 864e5;
  need(left > 0 && left < 366, `expires in ${Math.round(left)} days`);
} });
await check('API catalog', '/.well-known/api-catalog', { type: 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', test: ({ data }) => need(data.linkset.every((l) => URL.canParse(l.anchor) && l['service-desc'][0].href), 'bad linkset') });
await check('TDMRep', '/.well-known/tdmrep.json', { type: 'application/json', test: ({ data }) => need(Array.isArray(data) && data.every((r) => r.location && [0, 1].includes(r['tdm-reservation'])), 'bad rule') });
await check('agents.json', '/.well-known/agents.json', { type: 'application/json', test: ({ data }) => need(data.specVersion === '1.0' && data.capabilities.every((c) => /^[a-z0-9-]+$/.test(c.id) && c.endpoint.startsWith('https:') && ['REST', 'MCP', 'A2A'].includes(c.protocol)), 'bad capability') });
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
for (const [q, path] of [['power of attorney', 'power-of-attorney'], ['missed payments', 'contract-rights'], ['non-resident mortgage', 'mortgage']]) await check(`search: ${q}`, `/api/search?q=${encodeURIComponent(q)}`, { test: ({ data }) => need(data.results.some((r) => r.url.includes('/blog/') && r.url.includes(path)), 'the article is not found') });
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
for (const p of ['oauth-authorization-server', 'oauth-protected-resource', 'acp.json', 'http-message-signatures-directory']) await check(`not published: ${p}`, `/.well-known/${p}`, { status: 404 });

const { data: agent } = await check('A2A Agent Card', '/.well-known/agent-card.json', { type: 'application/json', test: ({ data, res }) => {
  for (const k of ['name', 'description', 'version', 'capabilities']) need(data[k], `no ${k}`);
  for (const k of ['supportedInterfaces', 'defaultInputModes', 'defaultOutputModes', 'skills']) need(data[k]?.length, `${k} is empty`);
  need(data.supportedInterfaces.every((i) => i.url.startsWith(`${site}/`) && i.protocolBinding === 'JSONRPC' && i.protocolVersion === '1.0'), 'bad interface');
  need(data.skills.every((s) => s.id && s.name && s.description && s.tags.length), 'bad skill');
  need(res.headers.get('etag') && /max-age/.test(res.headers.get('cache-control')), 'needs ETag and max-age');
} });
const a2aPath = new URL(agent?.supportedInterfaces[0].url ?? `${site}/a2a`).pathname;
const a2a = (method, params, headers = {}) => ({
  method: 'POST', type: 'application/json', headers: { 'Content-Type': 'application/json', 'A2A-Version': '1.0', ...headers },
  body: JSON.stringify({ jsonrpc: '2.0', id: 7, method, params }),
});
const ask = (question, extra) => a2a('SendMessage', { message: { messageId: 'check', role: 'ROLE_USER', contextId: 'c1', parts: [{ text: question }], ...extra } });
const tower = projects?.projects[0];
const detail = tower && await (await fetch(base + new URL(tower.api).pathname)).json();
const money = (n) => `AED ${n.toLocaleString('en-US')}`;
const townhouse = detail?.units.find((u) => u.kind === 'townhouse');
const twoBed = detail?.units.find((u) => u.kind === 'apartment' && u.bedrooms === 2);
for (const [question, expected, unwanted] of [
  ['Which projects do you have?', [tower?.name, money(tower?.priceFrom)]],
  ['How much is a two-bedroom apartment?', [money(twoBed?.priceFrom), detail?.updated], money(townhouse?.priceFrom)],
  ['Payment plan for a townhouse', townhouse?.payments.map((s) => money(s.amount)), money(twoBed?.priceFrom)],
  ['Is a 7 bedroom still available?', ['no home of the type', 'Availability is not published']],
  ['Price of a villa on Yas Island', ['lists no homes for sale there', 'Yas Island'], money(twoBed?.priceFrom)],
  ['How much is an apartment in Dubai?', ['lists no homes for sale there'], money(twoBed?.priceFrom)],
  ['Apartments under AED 3 million', [money(twoBed?.priceFrom), 'up to AED 3,000,000'], money(townhouse?.priceFrom)],
  ['Homes under 1M', ['no home of the type asked for with a starting price up to AED 1,000,000']],
  ['Does an off-plan home qualify for the Golden Visa?', ['/guides/golden-visa-off-plan']],
  ['How much can I borrow for an off-plan mortgage?', ['/blog/off-plan-mortgage']],
  ['Can I use a power of attorney?', ['/blog/power-of-attorney']],
  ['What is the weather in Paris?', ['Nothing on velbay.com answers that']],
  ['Best pasta recipe', ['Nothing on velbay.com answers that']],
]) await check(`A2A: ${question}`, a2aPath, { ...ask(question), test: ({ data }) => {
  const m = data.result.message;
  need(m.role === 'ROLE_AGENT' && m.messageId && m.contextId === 'c1' && data.id === 7 && m.parts[1].data, 'bad message');
  for (const e of expected) need(m.parts[0].text.includes(e), `answer lacks "${e}"`);
  need(!unwanted || !m.parts[0].text.includes(unwanted), `answer has "${unwanted}"`);
} });
const refuses = (code) => ({ data }) => need(data.error?.code === code && data.error.data[0]['@type'], `code ${data.error?.code}, expected ${code}`);
await check('A2A ListTasks', a2aPath, { ...a2a('ListTasks', {}), test: ({ data }) => need(data.result.tasks.length === 0 && data.result.nextPageToken === '', 'bad list') });
await check('A2A without a version', a2aPath, { ...a2a('ListTasks', {}, { 'A2A-Version': '' }), test: refuses(-32009) });
await check('A2A GetTask', a2aPath, { ...a2a('GetTask', { id: 'x' }), test: refuses(-32001) });
await check('A2A streaming', a2aPath, { ...a2a('SendStreamingMessage', {}), test: refuses(-32004) });
await check('A2A push', a2aPath, { ...a2a('CreateTaskPushNotificationConfig', {}), test: refuses(-32003) });
await check('A2A file part', a2aPath, { ...ask('', { parts: [{ url: 'https://example.com/a.pdf' }] }), test: refuses(-32005) });
await check('A2A bad params', a2aPath, { ...a2a('SendMessage', {}), test: refuses(-32602) });
await check('A2A unknown method', a2aPath, { ...a2a('message/send', {}), test: refuses(-32601) });
await check('A2A bad JSON', a2aPath, { ...a2a('ListTasks', {}), body: '{', test: refuses(-32700) });
await check('A2A large body', a2aPath, { ...ask('x'.repeat(20000)), status: 413, test: refuses(-32600) });
await check('A2A by GET', a2aPath, { status: 405, type: 'application/json' });
if (!target) { // uses up the limit of one made-up address; a proxy would overwrite it
  const from = a2a('ListTasks', {}, { 'X-Real-IP': '192.0.2.1' });
  for (let i = 0; i < 30; i++) await (await fetch(base + a2aPath, from)).arrayBuffer();
  await check('A2A rate limit', a2aPath, { ...from, status: 429, test: ({ res }) => need(Number(res.headers.get('retry-after')) > 0, 'no Retry-After') });
}

stop();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
