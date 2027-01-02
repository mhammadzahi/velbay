/**
 * Business details. Anything left null is omitted from the page and from the
 * structured data, so nothing unverified is ever published.
 */
const url = import.meta.env.SITE; // from SITE_URL, see astro.config.mjs

export const site = {
  name: 'Velbay',
  domain: new URL(url).host,
  url,
  description:
    'Velbay presents a private selection of new residential developments in Abu Dhabi, with sourced market data for international buyers.',
  tagline: 'New residential developments in Abu Dhabi, presented with the numbers and their sources.', // footer and Organization markup
  author: 'Mohamed Zahi',
  email: 'info@velbay.com' as string | null, // also receives the enquiries, unless LEAD_TO is set
  phone: '+971509267545' as string | null, // E.164
  whatsapp: null as string | null, // digits only
  address: null as string | null,
  licence: null as string | null, // brokerage licence / advertising permit no.
  // Official Velbay profiles, linked in the footer and named in the structured data.
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/velbay7/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/velbay7/' },
    { name: 'Facebook', url: 'https://www.facebook.com/velbay7' },
    { name: 'X', url: 'https://x.com/velbay7' },
    { name: 'YouTube', url: 'https://www.youtube.com/@velbay7' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@velbay7' },
    { name: 'Medium', url: 'https://medium.com/@velbay' },
  ],
  securityContact: 'mailto:info@velbay.com' as string | null, // mailto: or https: URI. Falls back to the contact page.
};

/**
 * May AI companies train models on this site? One switch for robots.txt, ai.txt and tdmrep.json.
 * Reading, indexing and quoting pages to answer questions is allowed either way.
 */
export const aiTraining: 'allow' | 'deny' = 'allow';

/** Public IDs. Google Analytics (G-K52997PLM2) is set up inside the Tag Manager container. */
export const analytics = { gtm: 'GTM-KDTTFWWZ', clarity: '101prdnbgax' };

/** Public by design: search engines fetch /<key>.txt to confirm that IndexNow pings are ours. */
export const indexNowKey = '71524fc80d4e948d0a054f8196a33532';

export const nav = [
  { href: '/projects/o1-district-tower-1', label: 'O1 D1STRICT Tower 1' },
  { href: '/neighborhoods/al-reem-island', label: 'Al Reem Island' },
  { href: '/investor-guide', label: 'Investor guide' },
  { href: '/blog', label: 'Blog' },
  { href: '/search', label: 'Search' },
];

export const residenceOptions = ['1.5 bedroom + maid', '2.5 bedroom + maid', '3.5 bedroom + maid', 'Townhouse', 'Not decided yet'];

export const intents = {
  brochure: 'Request the private brochure and availability',
  advisor: 'Speak with an Abu Dhabi investment advisor',
  viewing: 'Schedule a private viewing or consultation',
} as const;
export type Intent = keyof typeof intents;
