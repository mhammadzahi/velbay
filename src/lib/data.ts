import type { CollectionEntry } from 'astro:content';
import { absolute, day } from './pages';

/** Plain-data views of the content collections, served by the API and the MCP server. */
export const notice =
  'Prices are starting prices in AED and, with sizes, availability, specifications and dates, may change without notice. Information only, not financial, tax or legal advice.';

const projectUrl = (slug: string) => absolute(`/projects/${slug}`);

export const projectSummary = ({ slug, data: p }: CollectionEntry<'projects'>) => ({
  id: slug,
  name: p.name,
  developer: p.developer,
  location: `${p.island}, ${p.city}`,
  tenure: 'Freehold',
  completion: p.completion,
  residences: p.residencesTotal,
  priceFrom: Math.min(...p.units.map((u) => u.priceFrom)),
  currency: 'AED',
  updated: day(p.updated),
  url: projectUrl(slug),
  api: absolute(`/api/projects/${slug}.json`),
});

export const projectDetail = (entry: CollectionEntry<'projects'>) => {
  const { data: p } = entry;
  return {
    ...projectSummary(entry),
    summary: p.summary,
    coordinates: { latitude: p.coordinates.lat, longitude: p.coordinates.lng },
    configuration: p.configuration,
    units: p.units.map((u) => ({
      id: u.id, name: u.name, detail: u.detail, kind: u.kind, bedrooms: u.bedrooms, homes: u.count, priceFrom: u.priceFrom,
      sizeSqFt: { min: u.sizeMin, max: u.sizeMax }, features: u.features,
      payments: p.paymentPlan.map((s) => ({ label: s.label, due: s.due, percent: s.percent, amount: Math.round((u.priceFrom * s.percent) / 100) })),
    })),
    retail: { units: p.retail.count, sizeSqFt: { min: p.retail.sizeMin, max: p.retail.sizeMax } },
    fees: { registrationPercent: p.fees.registrationPercent, administration: p.fees.administration, reservationToken: p.fees.bookingToken },
    paymentMethods: p.paymentMethods,
    amenities: p.amenities.map((a) => ({ name: a.name, inspiredBy: a.country, level: a.level })),
    services: p.services,
    faqs: p.faqs,
    notice,
  };
};

export const areaData = ({ slug, data: n }: CollectionEntry<'neighborhoods'>) => ({
  id: slug,
  name: n.name,
  summary: n.summary,
  transactions: { valueBnAed: n.transactionsBn, period: '2026-01/2026-09', source: 'ADREC, published 7 November 2026' },
  ...(n.hasPage && {
    url: absolute(`/neighborhoods/${slug}`),
    driveTimes: n.driveTimes,
    education: n.education,
    healthcare: n.healthcare,
    faqs: n.faqs,
  }),
});
