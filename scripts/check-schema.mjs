/**
 * Checks the JSON-LD of every page against the official Schema.org vocabulary, and against the page itself.
 *   npm run build && npm run check:schema
 *   npm run check:schema -- https://velbay.com     (a deployed site)
 * The vocabulary is downloaded from schema.org once and kept in node_modules/.cache.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { toString } from 'hast-util-to-string';
import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { serve } from './serve.mjs';

const cache = new URL('../node_modules/.cache/schemaorg.jsonld', import.meta.url);
if (!existsSync(cache)) {
  const res = await fetch('https://schema.org/version/latest/schemaorg-current-https.jsonld');
  if (!res.ok) throw new Error(`schema.org answered ${res.status}`);
  const text = await res.text();
  JSON.parse(text);
  await mkdir(new URL('.', cache), { recursive: true });
  await writeFile(cache, text);
}
const list = (x) => [x ?? []].flat();
const terms = new Map(JSON.parse(await readFile(cache, 'utf8'))['@graph'].map((n) => [n['@id'].replace('schema:', ''), n]));
const ids = (n, key) => list(n?.[key]).map((x) => x['@id'].replace('schema:', ''));
const isClass = (t) => list(terms.get(t)?.['@type']).includes('rdfs:Class');
const family = (t) => [t, ...ids(terms.get(t), 'rdfs:subClassOf').flatMap(family)];

const EXTENSIONS = new Set(['query-input']); // Google's own, for SearchAction
const FORBIDDEN = new Set(['Product', 'AggregateRating', 'Review', 'RealEstateAgent']); // no reviews, no licence details yet
const NOT_PRINTED = new Set(['alternateName', 'inLanguage', 'addressCountry', 'unitCode', 'priceCurrency', 'urlTemplate', 'query-input']);
const squash = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
const number = (n) => n.toLocaleString('en-US');

/** Does a JSON value fit what the property may hold? */
function fits(value, ranges) {
  if (typeof value === 'object') return family(value['@type']).some((t) => ranges.includes(t));
  if (typeof value === 'number') return ranges.some((r) => ['Number', 'Integer', 'Float'].includes(r));
  if (typeof value === 'boolean') return ranges.includes('Boolean');
  if (ranges.includes('Text')) return true;
  if (URL.canParse(value)) return ranges.includes('URL') || ranges.some((r) => family(r).includes('Thing')); // an address may stand for the thing itself, as in ListItem.item
  return /^\d{4}-\d\d-\d\d/.test(value) && ranges.some((r) => ['Date', 'DateTime'].includes(r));
}

function read(html) {
  const tree = unified().use(rehypeParse).parse(html);
  const page = { blocks: [], ids: new Set(), images: '', text: '', meta: '' };
  visit(tree, 'element', (n) => {
    const p = n.properties ?? {};
    if (p.id) page.ids.add(p.id);
    if (n.tagName === 'script' && p.type === 'application/ld+json') page.blocks.push(toString(n));
    if (n.tagName === 'meta' && (p.name === 'description' || p.property === 'og:image')) page.meta += ` ${p.content}`;
    if ('itemScope' in p || 'typeOf' in p) page.other = true;
  });
  visit(tree, 'element', (n, i, parent) => { if (['script', 'style', 'template'].includes(n.tagName)) { parent.children.splice(i, 1); return i; } });
  visit(tree, 'text', (n) => { page.text += ` ${n.value}`; });
  page.text = squash(page.text).replace(/ ([.,;:])/g, '$1');
  page.meta = squash(page.meta);
  return page;
}

const target = process.argv[2];
const { base, stop } = target ? { base: new URL(target).origin, stop() {} } : await serve(Number(process.env.PORT ?? 4398));
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const site = new URL(xml.match(/<loc>(.*?)<\/loc>/)[1]).origin;
const indexable = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const paths = [...indexable, '/search', '/search?q=visa', '/thank-you', '/no-such-page'];
const pages = await Promise.all(paths.map(async (path) => ({ path, errors: [], ...read(await (await fetch(base + path)).text()) })));

// Everything defined anywhere, so that a reference to a node on another page can be followed.
const defined = new Map();
const walk = (node, seen) => {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, seen));
  if (!node || typeof node !== 'object') return;
  seen(node);
  for (const v of Object.values(node)) walk(v, seen);
};
for (const page of pages) {
  const say = (m) => page.errors.push(m);
  if (page.blocks.length !== 1) { say(`${page.blocks.length} JSON-LD blocks, expected 1`); page.graph = []; continue; }
  if (page.other) say('has microdata or RDFa as well');
  const data = JSON.parse(page.blocks[0]);
  if (data['@context'] !== 'https://schema.org') say('wrong @context');
  page.graph = data['@graph'];
  walk(page.graph, (n) => {
    if (!n['@id'] || !n['@type']) return;
    const before = defined.get(n['@id']);
    if (before && before !== n['@type'] && !(before === 'Article' || n['@type'] === 'Article')) say(`${n['@id']} is ${n['@type']} here and ${before} elsewhere`);
    defined.set(n['@id'], n['@type']);
  });
}

for (const page of pages) {
  const say = (m) => page.errors.push(m);
  const shown = (s) => { const t = squash(String(s)); return page.text.includes(t) || page.meta.includes(t); };
  walk(page.graph, (node) => {
    const type = node['@type'] ?? defined.get(node['@id']);
    if (!type) return say(`${node['@id'] ?? JSON.stringify(node).slice(0, 80)} leads nowhere`);
    if (FORBIDDEN.has(type)) say(`${type} is not allowed`);
    if (!isClass(type)) return say(`${type} is not a Schema.org type`);
    const kin = family(type);
    for (const [key, raw] of Object.entries(node)) {
      if (key.startsWith('@') || EXTENSIONS.has(key)) continue;
      const term = terms.get(key);
      if (!term) { say(`${type}.${key} is not a Schema.org property`); continue; }
      if (term['schema:supersededBy']) say(`${type}.${key} is superseded`);
      if (!ids(term, 'schema:domainIncludes').some((d) => kin.includes(d))) say(`${type} has no property ${key}`);
      for (const v of list(raw)) {
        const value = v?.['@id'] && !v['@type'] ? { ...v, '@type': defined.get(v['@id']) } : v;
        if (value?.['@type'] !== undefined || typeof value !== 'object') { if (!fits(value, ids(term, 'schema:rangeIncludes'))) say(`${type}.${key} cannot hold ${value['@type'] ?? JSON.stringify(value)}`); }
        if (typeof v !== 'string' || NOT_PRINTED.has(key) || type === 'WebSite') continue;
        if (/^\d{4}-\d\d-\d\d$/.test(v)) { const long = new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); if (!shown(long) && page.path !== '/blog') say(`date ${long} is not on the page`); }
        else if (/^https?:/.test(v)) {
          const url = new URL(v);
          if (url.origin === site && url.pathname === page.path && url.hash && !page.ids.has(url.hash.slice(1))) say(`${v}: no such anchor`);
        } else if (!shown(v) && !v.split(/, | \(|\)/).filter(Boolean).every(shown)) say(`${type}.${key} is not on the page: "${v.slice(0, 90)}"`);
      }
    }
    if (type === 'PriceSpecification' && !shown(`AED ${(node.minPrice / 1e6).toFixed(3)}M`)) say(`price ${node.minPrice} is not on the page`);
    for (const k of ['minValue', 'maxValue', 'latitude', 'longitude']) if (k in node && !shown(number(node[k])) && !shown(node[k])) say(`${type}.${k} ${node[k]} is not on the page`);
    if (type === 'QuantitativeValue' && 'value' in node && !shown(number(node.value))) say(`${node.value} is not on the page`);
  });

  const of = (...types) => page.graph.filter((n) => types.includes(n['@type']));
  const own = page.graph.map((n) => n['@id']).filter(Boolean);
  if (new Set(own).size !== own.length) say('an @id is defined twice');
  const [org] = of('Organization'), [web] = of('WebSite');
  if (org?.['@id'] !== `${site}/#organization` || web?.publisher?.['@id'] !== org['@id'] || web.potentialAction?.['@type'] !== 'SearchAction') say('Organization and WebSite are not linked');
  const trail = of('BreadcrumbList')[0]?.itemListElement;
  if (page.path !== '/' && (indexable.includes(page.path) || page.path.startsWith('/search'))) {
    if (!trail || trail[0].item !== site || trail.some((t, i) => t.position !== i + 1 || !t.name)) say('no valid BreadcrumbList');
    else if (trail.at(-1).item !== site + page.path.split('?')[0]) say('the breadcrumb ends on another page');
  }
  for (const a of of('Article', 'BlogPosting')) for (const k of ['headline', 'image', 'datePublished', 'dateModified', 'author', 'publisher']) if (!a[k]) say(`${a['@type']} has no ${k}`);
  if (page.path.startsWith('/projects/')) {
    const api = await (await fetch(`${base}/api${page.path}.json`)).json();
    const [l] = of('RealEstateListing');
    const offers = list(l?.offers);
    if (offers.length !== api.units.length || api.units.some((u) => !offers.some((o) => o.priceSpecification.minPrice === u.priceFrom && o.priceSpecification.priceCurrency === 'AED' && o.url.endsWith(`#${u.id}`)))) say('offers differ from the project data');
    const dev = page.graph.find((n) => n['@id'] === l?.mentions?.['@id']);
    if (dev?.name !== api.developer || dev['@id'] === org['@id']) say('the developer is not marked');
    if (!of('ApartmentComplex').length) say('no ApartmentComplex');
  }
  console.log(`${page.errors.length ? 'FAIL' : 'ok  '}  ${page.path.padEnd(52)} ${page.graph.map((n) => n['@type']).filter((t) => t !== 'WebSite').join(', ')}`);
  for (const e of new Set(page.errors)) console.log(`        ${e}`);
}
stop();
const bad = pages.filter((p) => p.errors.length).length;
console.log(`\n${pages.length - bad} pages passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
