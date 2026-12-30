import { getCollection, getEntry } from 'astro:content';
import { site } from './site';

export type PageInfo = { path: string; name: string; title: string; description: string; summary: string; published: Date; updated: Date };

/** Pages whose copy lives in their own .astro file. Change `updated` whenever that copy changes. */
export const staticPages = {
  home: {
    path: '/',
    name: 'Velbay home',
    title: 'Off-Plan Property in Abu Dhabi | O1 D1STRICT Tower 1 | Velbay',
    description: 'New off-plan homes in Abu Dhabi, led by O1 D1STRICT Tower 1 on Al Reem Island: 349 freehold residences from AED 2.018M on a 40/60 payment plan.',
    summary: 'Overview of the tower, starting prices, market figures and district ranking',
    published: new Date('2026-12-30'),
    updated: new Date('2026-12-30'),
  },
  guide: {
    path: '/investor-guide',
    name: 'Investor guide',
    title: 'Buying Property in Abu Dhabi: A Guide for Foreign Buyers',
    description: 'Can foreigners buy property in Abu Dhabi? Yes, freehold in designated zones. A sourced guide to costs, tax, ADGM law, escrow and the Golden Visa.',
    summary: 'Who can buy, tax, buying costs, ADGM law, Golden Visa rules and the buying steps',
    published: new Date('2026-12-30'),
    updated: new Date('2026-12-30'),
  },
  contact: {
    path: '/contact',
    name: 'Private enquiries',
    title: 'Private Enquiries | Velbay, Abu Dhabi Property',
    description: 'Request the O1 D1STRICT Tower 1 brochure and availability, speak with an Abu Dhabi investment advisor, or arrange a private consultation.',
    summary: 'The enquiry form, for people to complete',
    published: new Date('2026-12-30'),
    updated: new Date('2026-12-30'),
  },
} satisfies Record<string, PageInfo>;

export const getProjects = () => getCollection('projects');
export const getAreas = async () => (await getCollection('neighborhoods')).sort((a, b) => a.data.order - b.data.order);
export const getReem = async () => (await getEntry('neighborhoods', 'al-reem-island'))!.data;

/** Every indexable page. Sitemaps, llms.txt, search and the discovery files all read this list. */
export async function getPages(): Promise<PageInfo[]> {
  const projects = (await getProjects()).map(({ slug, data: p }) => ({
    path: `/projects/${slug}`, name: p.name, title: p.seoTitle, description: p.seoDescription,
    summary: 'Prices, floor plans, amenities, payment plan and fact sheet', published: p.published, updated: p.updated,
  }));
  const areas = (await getAreas()).filter((n) => n.data.hasPage).map(({ slug, data: n }) => ({
    path: `/neighborhoods/${slug}`, name: n.name, title: n.seoTitle!, description: n.seoDescription!,
    summary: 'Location, ADGM rules, drive times, schools, healthcare and market data', published: n.published!, updated: n.updated!,
  }));
  return [staticPages.home, ...projects, ...areas, staticPages.guide, staticPages.contact];
}

export const day = (d: Date) => d.toISOString().slice(0, 10);
export const markdownPath = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);
export const absolute = (path: string) => `${site.url}${path === '/' ? '/' : path}`;
