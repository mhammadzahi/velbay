import { absolute } from '@/lib/pages';
import { json, mcpUrl } from '@/lib/resources';
import { site } from '@/lib/site';

/**
 * Personal Agent Protocol 1.0: https://personalagentprotocol.org/docs/1.0/spec
 * No `auth`: there is no sign-in, which the spec allows when there is no OAuth issuer.
 */
export const GET = () => json({
  protocol_version: '1.0',
  organization: { name: site.name, domain: site.domain, logo_uri: absolute('/icon.png') },
  web: {},
  apis: [
    { type: 'openapi', url: absolute('/openapi.json'), description: 'Abu Dhabi projects, unit prices, payment schedules and site search' },
    { type: 'mcp', url: mcpUrl, description: 'The same property data and search as tools' },
  ],
});
