import { absolute, getAreas, getProjects } from '@/lib/pages';
import { json, version } from '@/lib/resources';
import { site } from '@/lib/site';

const str = { type: 'string' };
const int = { type: 'integer' };
const num = { type: 'number' };
const uri = { type: 'string', format: 'uri' };
const arr = (items: object) => ({ type: 'array', items });
const obj = (properties: Record<string, object>, optional: string[] = []) => ({ type: 'object', properties, required: Object.keys(properties).filter((k) => !optional.includes(k)) });
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const ok = (description: string, schema: object) => ({ description, content: { 'application/json': { schema } } });

export const GET = async () => {
  const size = obj({ min: int, max: int });
  const named = arr(obj({ name: str, note: str }));
  const summary = {
    id: str, name: str, developer: str, location: str, tenure: str, completion: { ...str, description: 'Anticipated completion' }, residences: int,
    priceFrom: { ...int, description: 'Lowest starting price' }, currency: { const: 'AED' }, updated: { ...str, format: 'date' }, url: uri, api: uri,
  };
  return json({
    openapi: '3.1.0',
    info: {
      title: `${site.name} property API`, version,
      description: 'Read-only and public. Prices are starting prices in AED. Availability is not published. Enquiries are made by people on the contact page and are not part of this API.',
    },
    servers: [{ url: site.url }],
    security: [],
    externalDocs: { url: absolute('/AGENTS.md'), description: 'How to use this site as an agent' },
    paths: {
      '/api/projects.json': { get: { operationId: 'listProjects', summary: 'List projects', responses: { 200: ok('Projects', obj({ projects: arr(ref('ProjectSummary')), notice: str })) } } },
      '/api/projects/{id}.json': {
        get: {
          operationId: 'getProject', summary: 'Get a project with units, payment schedules, fees and amenities',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', enum: (await getProjects()).map((p) => p.slug) } }],
          responses: { 200: ok('Project', ref('Project')), 404: { description: 'No such project' } },
        },
      },
      '/api/areas.json': { get: { operationId: 'listAreas', summary: `List ${(await getAreas()).length} Abu Dhabi districts with transaction values`, responses: { 200: ok('Areas', obj({ areas: arr(ref('Area')) })) } } },
      '/api/search': {
        get: {
          operationId: 'searchSite', summary: 'Search every page',
          parameters: [
            { name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 1, maxLength: 200 }, example: 'golden visa' },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 20, default: 10 } },
          ],
          responses: { 200: ok('Results, best first', obj({ query: str, results: arr(ref('Result')) })), 400: ok('Invalid q or limit', obj({ error: str })) },
        },
      },
    },
    components: {
      schemas: {
        ProjectSummary: obj(summary),
        Project: obj({
          ...summary, summary: str, coordinates: obj({ latitude: num, longitude: num }), configuration: str, units: arr(ref('Unit')),
          retail: obj({ units: int, sizeSqFt: size }), fees: obj({ registrationPercent: num, administration: int, reservationToken: int }),
          paymentMethods: arr(str), amenities: arr(obj({ name: str, inspiredBy: str, level: str })), services: arr(str), faqs: arr(ref('Faq')), notice: str,
        }),
        Unit: obj({
          id: str, name: str, detail: str, kind: { enum: ['apartment', 'townhouse'] }, bedrooms: num, homes: int, priceFrom: int, sizeSqFt: size, features: arr(str),
          payments: arr(obj({ label: str, due: str, percent: num, amount: { ...int, description: 'AED, at the starting price' } })),
        }),
        Area: obj({
          id: str, name: str, summary: str, transactions: obj({ valueBnAed: num, period: { ...str, description: 'ISO 8601 interval' }, source: str }),
          url: uri, driveTimes: arr(obj({ place: str, time: str })), education: named, healthcare: named, faqs: arr(ref('Faq')),
        }, ['url', 'driveTimes', 'education', 'healthcare', 'faqs']),
        Faq: obj({ question: str, answer: str }),
        Result: obj({ title: str, text: str, kind: str, url: uri }),
      },
    },
  });
};
