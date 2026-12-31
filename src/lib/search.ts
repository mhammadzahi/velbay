import { faqId, goldenVisaFaqs, guideFaqs, homeFaqs } from './faqs';
import { aed, aedM, sqft } from './format';
import { adgm, buyingSteps, costs, freeholdAreas, fundamentals, goldenVisa, market, taxes, taxNote } from './market';
import { getAreas, getPages, getPosts, getProjects, getReem } from './pages';

type Doc = { title: string; text: string; path: string; kind: string };
export type Hit = Doc;

const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase();
const words = (s: string) => fold(s).match(/[a-z0-9]+(?:[.,][0-9]+)*/g) ?? [];
const STOP = new Set('a an and are at be by can do does for from how i in is it me my of on or the there to what when where which who will with you'.split(' '));

/** Article prose without its Markdown, tables and components. */
const plain = (s: string) => s.replace(/<[A-Z][\s\S]*?\/>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]|^(?:[-#>]+|\d+\.) /gm, '').replace(/\s+/g, ' ').trim();

/** Everything the pages say, cut into answers that each link to the right place on the page. */
async function build(): Promise<Doc[]> {
  const [pages, projects, areas, reem] = await Promise.all([getPages(), getProjects(), getAreas(), getReem()]);
  const docs: Doc[] = pages.map((p) => ({ title: p.name, text: `${p.description} ${p.summary}`, path: p.path, kind: 'Page' }));
  const guide = '/investor-guide';
  const visa = '/guides/golden-visa-off-plan';
  const seen = new Set<string>();
  const faqs = (path: string, items: { question: string; answer: string }[]) => {
    for (const f of items) if (!seen.has(f.question) && seen.add(f.question)) docs.push({ title: f.question, text: f.answer, path: `${path}#${faqId(f.question)}`, kind: 'Question' });
  };

  for (const { slug, data: p } of projects) {
    const path = `/projects/${slug}`;
    for (const u of p.units) docs.push({ title: `${u.name}, ${p.name}`, text: `${u.detail}. Starting price ${aedM(u.priceFrom)}, ${sqft(u.sizeMin, u.sizeMax)}, ${u.count} homes. ${u.features.join(', ')}.`, path: `${path}#residences`, kind: 'Residence' });
    docs.push({ title: `Payment plan, ${p.name}`, text: p.paymentPlan.map((s) => `${s.percent}% ${s.label.toLowerCase()}, ${s.due}`).join('; '), path: `${path}#payment-plan`, kind: 'Payment' });
    docs.push({ title: `Fees and payment methods, ${p.name}`, text: `Registration fee ${p.fees.registrationPercent}%. Administration fees ${aed(p.fees.administration)}. Reservation token ${aed(p.fees.bookingToken)}. ${p.paymentMethods.join(', ')}.`, path: `${path}#fact-sheet`, kind: 'Payment' });
    for (const a of p.amenities) docs.push({ title: `${a.name}, ${p.name}`, text: `${a.country}, ${a.level}. ${a.text}`, path: `${path}#amenities`, kind: 'Amenity' });
    docs.push({ title: `Resident services, ${p.name}`, text: p.services.join('; '), path: `${path}#services`, kind: 'Service' });
    faqs(path, p.faqs);
  }
  for (const { slug, data: n } of areas) {
    const path = n.hasPage ? `/neighborhoods/${slug}` : `${guide}#districts`;
    docs.push({ title: `${n.name} property market`, text: `AED ${n.transactionsBn}bn of transactions, January to September 2026. ${n.summary}`, path, kind: 'Area' });
    if (!n.hasPage) continue;
    docs.push({ title: `Drive times from ${n.name}`, text: n.driveTimes.map((d) => `${d.place}: ${d.time}`).join('; '), path: `${path}#drive-times`, kind: 'Area' });
    for (const x of [...n.education, ...n.healthcare]) docs.push({ title: x.name, text: `${x.note}. Schools, education and healthcare near ${n.name}.`, path: `${path}#schools-healthcare`, kind: 'Area' });
    faqs(path, n.faqs);
  }
  const facts = (anchor: string, prefix: string, items: { title: string; text: string }[], page = guide) =>
    items.forEach((f) => docs.push({ title: `${prefix}: ${f.title}`, text: f.text, path: `${page}#${anchor}`, kind: 'Guide' }));
  facts('market', 'Abu Dhabi market', market.map((m) => ({ title: m.value, text: `${m.label}. ${m.detail}` })));
  facts('rules', 'Golden Visa', goldenVisa, visa);
  facts('freehold-areas', 'Buying in Abu Dhabi', [{ title: 'Freehold areas for foreigners', text: `${freeholdAreas.join(', ')}.` }]);
  facts('tax', 'Tax', taxes.map((t) => ({ title: `${t.item.replace('*', '')} ${t.rate}`, text: taxNote.replace('* ', '') })));
  facts('costs', 'Buying costs', costs);
  facts('adgm', 'ADGM', adgm);
  facts('fundamentals', 'Abu Dhabi', fundamentals);
  facts('buying-steps', 'How to buy', buyingSteps);
  for (const post of await getPosts()) {
    const path = `/blog/${post.slug}`;
    docs.push({ title: post.data.name, text: post.data.answer, path, kind: 'Article' });
    const headings = (await post.render()).headings.filter((h) => h.depth === 2);
    const sections = post.body.split(/^## .+$/m).slice(1);
    headings.forEach((h, i) => { const text = plain(sections[i]); if (text) docs.push({ title: h.text, text, path: `${path}#${h.slug}`, kind: 'Article' }); });
  }
  faqs(visa, goldenVisaFaqs);
  faqs(guide, guideFaqs);
  faqs('/', homeFaqs(projects[0].data, reem));
  return docs;
}

let index: Promise<{ doc: Doc; title: string[]; text: string[] }[]> | undefined;
const load = () => (index ??= build().then((docs) => docs.map((doc) => ({ doc, title: words(doc.title), text: words(doc.text) }))));

const score = (term: string, list: string[], weight: number) => {
  let best = 0;
  for (const w of list) if (w === term) return weight * 2; else if (w.startsWith(term)) best = weight;
  return best;
};

/**
 * Matches word beginnings, titles first. Falls back to partial matches when nothing has every word,
 * down to `minShare` of the words.
 */
export async function search(query: string, limit = 20, minShare = 0): Promise<Hit[]> {
  const all = words(query.slice(0, 200));
  const terms = [...new Set(all.filter((w) => !STOP.has(w)))].slice(0, 12);
  if (!terms.length) terms.push(...all.slice(0, 1));
  if (!terms.length) return [];
  const ranked = (await load())
    .map(({ doc, title, text }) => {
      const scores = terms.map((t) => score(t, title, 3) + score(t, text, 1));
      return { doc, matched: scores.filter(Boolean).length, total: scores.reduce((a, b) => a + b, 0) + (doc.kind === 'Question' ? 1 : 0) }; // full answers win ties
    })
    .filter((r) => r.matched);
  const best = Math.max(0, ...ranked.map((r) => r.matched));
  if (best < terms.length * minShare) return [];
  return ranked.filter((r) => r.matched === best).sort((a, b) => b.total - a.total).slice(0, limit).map((r) => r.doc);
}
