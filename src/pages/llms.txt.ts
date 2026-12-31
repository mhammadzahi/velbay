import { guidance } from '@/lib/docs/agents';
import { adgm, federalVisaSource, freeholdAreas, freeholdSource, goldenVisa, goldenVisaSource, market, marketSources, taxes, taxNote } from '@/lib/market';
import { aedM, sqft } from '@/lib/format';
import { absolute, day, getAreas, getProjects, getReem } from '@/lib/pages';
import { list, pageLinks, resources, text } from '@/lib/resources';
import { site } from '@/lib/site';

/** Brief for AI assistants in the llms.txt format, generated from the same data as the pages. */
export const GET = async () => {
  const [projects, areas, reem] = await Promise.all([getProjects(), getAreas(), getReem()]);
  return text(`# ${site.name}

> ${site.description}

## Guidance for assistants

${list(guidance)}

## Pages

${await pageLinks()}

## Data and tools

${list(resources.filter((r) => r.path !== '/llms.txt').map((r) => `[${r.name}](${absolute(r.path)}): ${r.text}`))}

${projects.map(({ data: p }) => `## ${p.name}

${p.summary} Updated ${day(p.updated)}.

| Residence | Homes | Size | Starting price |
| --- | --- | --- | --- |
${p.units.map((u) => `| ${u.name} | ${u.count} | ${sqft(u.sizeMin, u.sizeMax)} | ${aedM(u.priceFrom)} |`).join('\n')}

Payment plan:

${list(p.paymentPlan.map((s) => `${s.percent}%: ${s.label}, ${s.due}`))}

Amenities: ${p.amenities.map((a) => `${a.name} (${a.country})`).join('; ')}.`).join('\n\n')}

## Al Reem Island

${reem.summary}

${list([...reem.driveTimes.map((d) => `${d.place}: ${d.time} by car`), ...adgm.map((a) => a.text)])}

## Abu Dhabi market

${list(market.map((m) => `${m.value}: ${m.label}. ${m.detail}`))}

Transactions by district, January to September 2026: ${areas.map((n) => `${n.data.name} AED ${n.data.transactionsBn}bn`).join(', ')}.
${marketSources}

## Freehold areas for foreign buyers

${freeholdAreas.join(', ')}. ADREC counted 50 investment zones in mid-2026.
Source: ${freeholdSource.text}, ${freeholdSource.url}, updated ${freeholdSource.updated}.

## Residency and tax

${list([...goldenVisa.map((g) => `${g.title}: ${g.text}`), ...taxes.map((t) => `${t.item}: ${t.rate}`)])}

Golden Visa term: the Abu Dhabi Residents Office lists 10 years for property investors, the UAE Government portal lists 5.
Sources: ${goldenVisaSource.url} and ${federalVisaSource.url}, checked ${goldenVisaSource.checked}.

${taxNote}
`);
};
