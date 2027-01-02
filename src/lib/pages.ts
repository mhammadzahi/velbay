import { getCollection, getEntry } from 'astro:content';
import { site } from './site';

export type PageInfo = { path: string; name: string; title: string; description: string; summary: string; published: Date; updated: Date };

/** Pages whose copy lives in their own .astro file. Change `updated` whenever that copy changes. */
export const staticPages = {
  home: {
    path: '/',
    name: 'Velbay home',
    title: 'Abu Dhabi Off-Plan Property: New Homes on Al Reem | Velbay',
    description: 'New off-plan homes in Abu Dhabi, led by O1 D1STRICT Tower 1 on Al Reem Island: 349 freehold residences from AED 2.018M on a 40/60 payment plan.',
    summary: 'Overview of the tower, starting prices, market figures and district ranking',
    published: new Date('2026-12-30'),
    updated: new Date('2026-12-31'),
  },
  guide: {
    path: '/investor-guide',
    name: 'Investor guide',
    title: 'How to Buy Property in Abu Dhabi: Guide for Foreigners',
    description: 'How to buy property in Abu Dhabi as a foreigner: the five steps, freehold areas, fees, tax and how off-plan payments are protected, with sources.',
    summary: 'The buying steps, freehold areas, costs, tax, ADGM law and off-plan buyer protection',
    published: new Date('2026-12-30'),
    updated: new Date('2026-12-31'),
  },
  goldenVisa: {
    path: '/guides/golden-visa-off-plan',
    name: 'Golden Visa for off-plan property',
    title: 'Golden Visa for Off-Plan Property in Abu Dhabi | Velbay',
    description: 'An off-plan home can qualify you for the UAE Golden Visa in Abu Dhabi, but only once AED 2 million has been paid. The rule, documents and worked dates.',
    summary: 'When an off-plan home qualifies, the documents, mortgages, and worked dates for Tower 1',
    published: new Date('2026-12-31'),
    updated: new Date('2026-12-31'),
  },
  blog: {
    path: '/blog',
    name: 'Blog',
    title: 'Blog: Buying Off-Plan Property in Abu Dhabi | Velbay',
    description: 'Plain answers for people buying off-plan in Abu Dhabi: contract rights, mortgages and powers of attorney, with worked figures and official sources.',
    summary: 'Articles on contracts, mortgages and buying from abroad, with official sources',
    published: new Date('2026-12-31'),
    updated: new Date('2026-12-31'),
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
  privacy: {
    path: '/privacy',
    name: 'Privacy',
    title: 'Privacy and Cookies | Velbay, Abu Dhabi Property',
    description: 'What Velbay learns when you visit this site or send an enquiry, which analytics cookies it uses, how to refuse them, and how to have your details deleted.',
    summary: 'What the site records, analytics cookies and how to refuse them, and how to have details deleted',
    published: new Date('2026-12-31'),
    updated: new Date('2027-01-02'),
  },
} satisfies Record<string, PageInfo>;

export const getProjects = () => getCollection('projects');
export const getAreas = async () => (await getCollection('neighborhoods')).sort((a, b) => a.data.order - b.data.order);
export const getPosts = async () => (await getCollection('blog')).sort((a, b) => +b.data.published - +a.data.published || a.slug.localeCompare(b.slug));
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
  const posts = (await getPosts()).map(({ slug, data: b }) => ({
    path: `/blog/${slug}`, name: b.name, title: b.seoTitle, description: b.seoDescription, summary: b.summary, published: b.published, updated: b.updated,
  }));
  return [staticPages.home, ...projects, ...areas, staticPages.guide, staticPages.goldenVisa, staticPages.blog, ...posts, staticPages.contact, staticPages.privacy];
}

export const day = (d: Date) => d.toISOString().slice(0, 10);
export const markdownPath = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);
export const absolute = (path: string) => `${site.url}${path === '/' ? '/' : path}`;
