import { skillDescription, skillName } from '@/lib/docs/skill';
import { absolute } from '@/lib/pages';
import { a2aDescription, a2aTitle, json, mcpDescription, mcpTitle, version } from '@/lib/resources';
import { site } from '@/lib/site';

/**
 * One document for two standards, served here and at /.well-known/ard.json:
 * AI Catalog (https://github.com/Agent-Card/ai-catalog) and
 * Agentic Resource Discovery (https://github.com/ards-project/ard-spec).
 */
const id = (name: string, kind: string) => `urn:air:${new URL(site.url).hostname}:${name}:${kind}`;
export const GET = () => json({
  specVersion: '1.0',
  host: { displayName: site.name, documentationUrl: absolute('/AGENTS.md'), logoUrl: absolute('/icon.png') },
  entries: [
    {
      identifier: id('property', 'mcp'),
      type: 'application/mcp-server-card+json',
      url: absolute('/mcp/server-card'),
      displayName: mcpTitle,
      description: mcpDescription,
      version,
      capabilities: ['search_site', 'list_projects', 'get_project'],
      representativeQueries: ['what does a two-bedroom at O1 D1STRICT Tower 1 cost', 'show the payment schedule for a Tower 1 apartment', 'can foreigners buy freehold on Al Reem Island'],
    },
    {
      identifier: id('property', 'a2a'),
      type: 'application/a2a-agent-card+json',
      url: absolute('/.well-known/agent-card.json'),
      displayName: a2aTitle,
      description: a2aDescription,
      version,
      representativeQueries: ['how much is a two-bedroom apartment in Abu Dhabi', 'show the payment plan for a townhouse on Al Reem Island'],
    },
    {
      identifier: id(skillName, 'skill'),
      type: 'application/agent-skills+md',
      url: absolute(`/.well-known/agent-skills/${skillName}/SKILL.md`),
      displayName: 'Velbay property data skill',
      description: skillDescription,
      representativeQueries: ['find new homes for sale on Al Reem Island', 'when does an off-plan home in Abu Dhabi count towards the Golden Visa'],
    },
    {
      identifier: id('property-api', 'openapi'),
      type: 'application/openapi+json',
      url: absolute('/openapi.json'),
      displayName: 'Velbay property API',
      description: 'Read-only JSON API for projects, units, payment schedules, areas and site search.',
      version,
      representativeQueries: ['get Abu Dhabi off-plan unit prices as JSON', 'list Abu Dhabi districts by transaction value'],
    },
  ],
}, 'application/ai-catalog+json');
