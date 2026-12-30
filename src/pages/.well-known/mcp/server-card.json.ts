import { supportedProtocolVersions } from '@/lib/mcp';
import { absolute } from '@/lib/pages';
import { json, mcpDescription, mcpName, mcpTitle, mcpUrl, version } from '@/lib/resources';
import { site } from '@/lib/site';

/**
 * https://modelcontextprotocol.io/seps/2127-mcp-server-cards
 * The spec's recommended address is /mcp/server-card, where server.mjs serves this same file.
 */
export const GET = () => json({
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: mcpName,
  version,
  title: mcpTitle,
  description: mcpDescription,
  websiteUrl: site.url,
  icons: [{ src: absolute('/icon.png'), mimeType: 'image/png', sizes: ['512x512'] }],
  remotes: [{ type: 'streamable-http', url: mcpUrl, supportedProtocolVersions }],
}, 'application/mcp-server-card+json');
