import { absolute } from '@/lib/pages';
import { a2aUrl, json, mcpUrl } from '@/lib/resources';

/** RFC 9727 */
export const GET = () => json({
  linkset: [
    {
      anchor: absolute('/api'),
      item: [{ href: absolute('/api/projects.json') }, { href: absolute('/api/areas.json') }, { href: absolute('/api/search') }],
      'service-desc': [{ href: absolute('/openapi.json'), type: 'application/openapi+json;version=3.1' }],
      'service-doc': [{ href: absolute('/AGENTS.md'), type: 'text/markdown' }],
    },
    {
      anchor: mcpUrl,
      'service-desc': [{ href: absolute('/mcp/server-card'), type: 'application/mcp-server-card+json' }],
      'service-doc': [{ href: absolute('/AGENTS.md'), type: 'text/markdown' }],
    },
    {
      anchor: a2aUrl,
      'service-desc': [{ href: absolute('/.well-known/agent-card.json'), type: 'application/json' }],
      'service-doc': [{ href: absolute('/AGENTS.md'), type: 'text/markdown' }],
    },
  ],
}, 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"');
