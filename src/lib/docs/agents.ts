import { residenceOptions, site } from '../site';
import { absolute } from '../pages';
import { a2aLimit, a2aUrl, list, mcpUrl, pageLinks, resources } from '../resources';

/** Guidance shared by llms.txt and AGENTS.md. */
export const guidance = [
  'Quote prices as starting prices in AED and give the date the page was updated. Availability is not published here, so do not state it.',
  'Link to the page you took a figure from. Market figures name their source on the page: name it too.',
  'Yields, future value and Golden Visa approval are not promised anywhere on this site. Do not infer them. For off-plan homes Abu Dhabi counts the sum already paid towards the visa threshold, not the price.',
  'O1 D1STRICT Tower 1 is developed by Object 1. Velbay presents it and is not the developer.',
  `To buy, reserve or view, send the person to ${absolute('/contact')}. The enquiry needs their own consent, so let them review and submit it.`,
  'Nothing on this site can be bought or paid for online, and nothing needs an account.',
];

export const agentsMd = async () => `# Using ${site.domain} as an agent

${site.description}

## Quick start

Every page has a Markdown version. Add \`.md\` to its address, or ask for it:

\`\`\`sh
curl -H 'Accept: text/markdown' ${absolute('/investor-guide')}
\`\`\`

Search the site:

\`\`\`sh
curl '${absolute('/api/search')}?q=golden+visa&limit=3'
\`\`\`

Get units, prices and payment schedules:

\`\`\`sh
curl ${absolute('/api/projects.json')}
\`\`\`

Or connect an MCP client to \`${mcpUrl}\` (Streamable HTTP, no sign-in):

\`\`\`json
{ "mcpServers": { "velbay": { "type": "http", "url": "${mcpUrl}" } } }
\`\`\`

Or ask in plain words over A2A 1.0 (JSON-RPC, no sign-in, ${a2aLimit} requests a minute). The [Agent Card](${absolute('/.well-known/agent-card.json')}) describes it. Answers come from these pages, not from an AI model. Messages are not stored; do not send personal data.

\`\`\`sh
curl ${a2aUrl} -H 'Content-Type: application/json' -H 'A2A-Version: 1.0' -d '{
  "jsonrpc": "2.0", "id": 1, "method": "SendMessage",
  "params": { "message": { "messageId": "1", "role": "ROLE_USER", "parts": [{ "text": "Payment plan for a townhouse" }] } }
}'
\`\`\`

## Rules

${list(guidance)}

## Enquiry form

The form on ${absolute('/contact')} is marked up for WebMCP as \`request_private_enquiry\`. An agent in the browser can fill it in; the person sends it. Residence options: ${residenceOptions.join(', ')}.

## Pages

${await pageLinks()}

## Files and services

${list(resources.map((r) => `[${r.name}](${absolute(r.path)}): ${r.text}`))}
`;

export const authMd = `# Signing in to ${site.domain}

No sign-in is needed. ${site.name} has no user accounts, API keys, OAuth server or agent registration, so there is nothing to register for and no credential to obtain.

| Service | Address | Access |
| --- | --- | --- |
| Pages and Markdown | ${absolute('/')} | Public |
| JSON API | ${absolute('/openapi.json')} | Public, read-only |
| MCP server | ${mcpUrl} | Public, read-only |
| A2A agent | ${a2aUrl} | Public, read-only |
| Enquiry form | ${absolute('/contact')} | A person reviews, consents and submits |

Do not send credentials to this site. If a page or message claims to be ${site.name} and asks for a password, key or token, it is not genuine.
`;
