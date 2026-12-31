import { absolute, getPages, markdownPath } from './pages';
import { site } from './site';
import { version } from '../../package.json';

export { version };
export const mcpUrl = absolute('/mcp');
export const mcpName = `${site.domain.replace(/^www\./, '').split(':')[0].split('.').reverse().join('.')}/property`;
export const mcpTitle = 'Velbay property data';
export const mcpDescription = 'Read-only prices, units, payment plans and area facts for new homes in Abu Dhabi.';
export const a2aUrl = absolute('/a2a');
export const a2aTitle = 'Velbay property assistant';
export const a2aDescription = 'Answers questions about new homes in Abu Dhabi: projects, home types, starting prices and payment plans.';
/** Requests per minute from one address. */
export const a2aLimit = 30;

/** Machine-readable files, listed in sitemap.md, AGENTS.md and llms.txt. */
export const resources = [
  { path: '/llms.txt', name: 'llms.txt', text: 'short brief and guidance for assistants' },
  { path: '/llms-full.txt', name: 'llms-full.txt', text: 'the full text of every page in one file' },
  { path: '/AGENTS.md', name: 'AGENTS.md', text: 'how an agent should use this site' },
  { path: '/auth.md', name: 'auth.md', text: 'sign-in: none is needed' },
  { path: '/openapi.json', name: 'OpenAPI description', text: 'the read-only JSON API' },
  { path: '/api/projects.json', name: 'Projects as JSON', text: 'every project, with links to full details' },
  { path: '/api/areas.json', name: 'Areas as JSON', text: 'Abu Dhabi districts with transaction values' },
  { path: '/mcp', name: 'MCP server', text: 'the same data over Model Context Protocol, by POST' },
  { path: '/.well-known/agent-card.json', name: 'A2A Agent Card', text: 'describes the read-only question service at /a2a, by POST' },
  { path: '/.well-known/api-catalog', name: 'API catalog', text: 'RFC 9727 link set' },
  { path: '/.well-known/ai-catalog.json', name: 'AI catalog', text: 'MCP server, A2A agent, skill and API for agent registries' },
  { path: '/.well-known/agent-skills/index.json', name: 'Agent Skills', text: 'a skill for querying this data' },
  { path: '/ai.txt', name: 'ai.txt', text: 'AI usage policy' },
  { path: '/sitemap.xml', name: 'XML sitemap', text: 'for search engines' },
];

export const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
export const pageLinks = async () => list((await getPages()).map((p) => `[${p.name}](${absolute(markdownPath(p.path))}): ${p.summary}`));

export const file = (body: string | Uint8Array, type: string) => new Response(body as BodyInit, { headers: { 'Content-Type': type } });
export const text = (body: string) => file(body, 'text/plain; charset=utf-8');
export const markdown = (body: string) => file(body, 'text/markdown; charset=utf-8');
export const json = (data: unknown, type = 'application/json; charset=utf-8') => file(`${JSON.stringify(data, null, 2)}\n`, type);
