import { createMcpHandler, fromJsonSchema, McpServer, type JsonSchemaType } from '@modelcontextprotocol/server';
import { projectDetail, projectSummary, notice } from './data';
import { absolute, getProjects } from './pages';
import { mcpDescription, mcpName, mcpTitle, version } from './resources';
import { search } from './search';

export const supportedProtocolVersions = ['2026-07-28', '2025-11-25', '2025-06-18'];

const reply = (data: Record<string, unknown>) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }], structuredContent: data });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const object = <T>(properties: NonNullable<JsonSchemaType['properties']> = {}, required: string[] = []) =>
  fromJsonSchema<T>({ type: 'object', properties, required, additionalProperties: false });

function build() {
  const server = new McpServer({ name: mcpName, title: mcpTitle, version, description: mcpDescription }, {
    instructions: `Prices are starting prices in AED. Availability is not published: send people to ${absolute('/contact')}. Link to the url of each result you use.`,
  });
  server.registerTool('search_site', {
    title: 'Search Velbay',
    description: 'Search every page: residences, amenities, payment plan, Al Reem Island, Golden Visa, tax and ADGM rules. Returns short answers with links.',
    inputSchema: object<{ query: string; limit?: number }>({
      query: { type: 'string', minLength: 1, maxLength: 200, description: 'Words to find' },
      limit: { type: 'integer', minimum: 1, maximum: 20, default: 8 },
    }, ['query']),
    annotations: readOnly,
  }, async ({ query, limit = 8 }) => reply({ results: (await search(query, limit)).map(({ path, ...hit }) => ({ ...hit, url: absolute(path) })) }));
  server.registerTool('list_projects', {
    title: 'List projects',
    description: 'List the residential projects Velbay presents, with location, completion and lowest starting price.',
    inputSchema: object<Record<string, never>>(),
    annotations: readOnly,
  }, async () => reply({ projects: (await getProjects()).map(projectSummary), notice }));
  server.registerTool('get_project', {
    title: 'Get a project',
    description: 'Get one project in full: unit types, sizes, starting prices, dated payment schedule per unit, fees, amenities and questions.',
    inputSchema: object<{ id: string }>({ id: { type: 'string', maxLength: 100, description: 'Project id from list_projects' } }, ['id']),
    annotations: readOnly,
  }, async ({ id }) => {
    const entry = (await getProjects()).find((p) => p.slug === id);
    if (!entry) return { isError: true, content: [{ type: 'text' as const, text: `No project has the id "${id}". Call list_projects for valid ids.` }] };
    return reply(projectDetail(entry));
  });
  return server;
}

/** Stateless: serves the 2026-07-28 revision and older clients that still call `initialize`. */
export const mcp = createMcpHandler(build, { maxRequestBodySize: 64 * 1024, onerror: (e) => console.error('[mcp]', e.message) });
