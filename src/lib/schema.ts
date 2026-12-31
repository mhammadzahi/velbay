import type { CollectionEntry } from 'astro:content';
import { day } from './pages';
import { site } from './site';

type Node = Record<string, unknown>;
export const abs = (path: string) => new URL(path, site.url).href.replace(/\/$/, '');
const ORG = `${site.url}/#organization`;
const AUTHOR = `${site.url}/#author`;
const ABU_DHABI = { '@type': 'City', name: 'Abu Dhabi', sameAs: 'https://www.wikidata.org/wiki/Q1519' };

export const organization = (): Node => ({
  '@type': 'Organization',
  '@id': ORG,
  name: site.name,
  alternateName: site.domain,
  url: site.url,
  logo: { '@type': 'ImageObject', url: `${site.url}/icon.png`, width: 512, height: 512 },
  description: site.description,
  areaServed: ABU_DHABI,
  ...(site.email && { email: site.email }),
  ...(site.phone && { telephone: site.phone }),
  ...(site.address && { address: site.address }),
  ...(site.social.length && { sameAs: site.social.map((s) => s.url) }),
});

const author = (): Node => ({ '@type': 'Person', '@id': AUTHOR, name: site.author });

export const website = (): Node => ({
  '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: site.name, inLanguage: 'en', publisher: { '@id': ORG },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/search?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
});

export const article = (a: { path: string; headline: string; description: string; published: Date; updated: Date; about?: Node }): Node => ({
  '@type': 'Article',
  '@id': `${abs(a.path)}#article`,
  headline: a.headline,
  description: a.description,
  mainEntityOfPage: abs(a.path),
  inLanguage: 'en',
  datePublished: day(a.published),
  dateModified: day(a.updated),
  author: author(),
  publisher: { '@id': ORG },
  ...(a.about && { about: a.about }),
});

export const blogPosting = (a: Parameters<typeof article>[0] & { image: string; sources: { title: string; url: string }[] }): Node => ({
  ...article(a),
  '@type': 'BlogPosting',
  image: a.image,
  isPartOf: { '@id': `${abs('/blog')}#blog` },
  citation: a.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })),
});

export const blog = (b: { name: string; description: string }, posts: { path: string; name: string; published: Date; updated: Date }[]): Node => ({
  '@type': 'Blog',
  '@id': `${abs('/blog')}#blog`,
  url: abs('/blog'),
  name: b.name,
  description: b.description,
  inLanguage: 'en',
  publisher: { '@id': ORG },
  blogPost: posts.map((p) => ({ '@type': 'BlogPosting', '@id': `${abs(p.path)}#article`, headline: p.name, url: abs(p.path), datePublished: day(p.published), dateModified: day(p.updated), author: author() })),
});

export const breadcrumbs = (items: { name: string; path: string }[]): Node => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Velbay', path: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path),
  })),
});

export const faqPage = (faqs: { question: string; answer: string }[]): Node => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});

export const reemPlace = (n: CollectionEntry<'neighborhoods'>['data']): Node => ({
  '@type': 'Place',
  '@id': `${abs('/neighborhoods/al-reem-island')}#place`,
  name: `${n.name}, Abu Dhabi`,
  description: n.summary,
  url: abs('/neighborhoods/al-reem-island'),
  ...(n.coordinates && { geo: { '@type': 'GeoCoordinates', latitude: n.coordinates.lat, longitude: n.coordinates.lng } }),
  containedInPlace: ABU_DHABI,
});

export const listing = (p: CollectionEntry<'projects'>['data'], slug: string, image: string): Node[] => {
  const url = abs(`/projects/${slug}`);
  const address = { '@type': 'PostalAddress', streetAddress: p.island, addressLocality: p.city, addressCountry: 'AE' };
  const geo = { '@type': 'GeoCoordinates', latitude: p.coordinates.lat, longitude: p.coordinates.lng };
  return [
    {
      '@type': 'RealEstateListing',
      '@id': `${url}#listing`,
      url,
      name: `${p.name}, ${p.island}, ${p.city}`,
      description: p.summary,
      datePosted: day(p.published),
      datePublished: day(p.published),
      dateModified: day(p.updated),
      author: author(),
      image,
      inLanguage: 'en',
      publisher: { '@id': ORG },
      about: { '@id': `${url}#building` },
      mainEntity: p.units.map((u) => ({ '@id': `${url}#${u.id}` })),
    },
    {
      '@type': 'ApartmentComplex',
      '@id': `${url}#building`,
      name: p.name,
      description: p.summary,
      image,
      address,
      geo,
      numberOfAccommodationUnits: p.residencesTotal,
      containedInPlace: { '@type': 'Place', ...(p.area && { '@id': `${abs(`/neighborhoods/${p.area}`)}#place` }), name: `${p.island}, ${p.city}` },
      amenityFeature: p.amenities.map((a) => ({ '@type': 'LocationFeatureSpecification', name: `${a.name} (${a.country})`, value: true })),
    },
    ...p.units.map((u) => ({
      '@type': u.kind === 'townhouse' ? 'SingleFamilyResidence' : 'Apartment',
      '@id': `${url}#${u.id}`,
      name: `${u.name}, ${p.name}`,
      description: u.description,
      address,
      geo,
      numberOfBedrooms: u.bedrooms,
      floorSize: { '@type': 'QuantitativeValue', minValue: u.sizeMin, maxValue: u.sizeMax, unitCode: 'FTK' },
      potentialAction: {
        '@type': 'BuyAction',
        target: `${url}#enquire`,
        priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'AED', minPrice: u.priceFrom },
      },
    })),
  ];
};
