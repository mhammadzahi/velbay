import { absolute } from '@/lib/pages';
import { a2aDescription, a2aLimit, a2aUrl, json, mcpUrl } from '@/lib/resources';
import { site } from '@/lib/site';

/** https://www.ietf.org/archive/id/draft-car-agents-txt-wellknown-00.txt */
export const GET = () => {
  const auth = { type: 'none' };
  const rest = (id: string, path: string, description: string) => ({ id, description, endpoint: absolute(path), method: 'GET', protocol: 'REST', auth, openapi: absolute('/openapi.json') });
  return json({
    specVersion: '1.0',
    site: { name: site.name, url: site.url, description: site.description },
    capabilities: [
      { ...rest('site-search', '/api/search', 'Search every page'), params: [{ name: 'q', in: 'query', type: 'string', required: true, description: 'Words to find' }, { name: 'limit', in: 'query', type: 'integer', description: '1 to 20' }] },
      rest('project-list', '/api/projects.json', 'List projects, each with a link to units, prices and payment schedules'),
      rest('area-list', '/api/areas.json', 'List Abu Dhabi districts with transaction values'),
      { id: 'property-mcp', description: 'Search and read projects over Model Context Protocol', endpoint: mcpUrl, method: 'POST', protocol: 'MCP', auth },
      { id: 'property-questions', description: a2aDescription, endpoint: a2aUrl, method: 'POST', protocol: 'A2A', auth, rateLimit: { requests: a2aLimit, window: 'minute' } },
    ],
    access: { allow: ['/*'], disallow: ['/api/enquiry'] },
    agents: { '*': {} },
  });
};
