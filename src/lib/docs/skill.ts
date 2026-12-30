import { createHash } from 'node:crypto';
import { absolute } from '../pages';
import { mcpUrl } from '../resources';

export const skillName = 'velbay-property-data';
export const skillDescription =
  'Look up new homes in Abu Dhabi presented by Velbay: starting prices, unit sizes, payment schedules, amenities and Al Reem Island facts. Use when someone asks about O1 D1STRICT Tower 1, its payment plan, or buying on Al Reem Island.';

export const skillMd = `---
name: ${skillName}
description: "${skillDescription}"
---

# Velbay property data

Read-only and public. No key or sign-in.

## Find the answer

1. For a question in words, search first. Each result has a \`title\`, \`text\` and \`url\`.

   \`\`\`sh
   curl '${absolute('/api/search')}?q=payment+plan&limit=5'
   \`\`\`

2. For prices, sizes or payment dates, read the project. \`priceFrom\` and \`payments[].amount\` are in AED.

   \`\`\`sh
   curl ${absolute('/api/projects/o1-district-tower-1.json')}
   \`\`\`

3. For full text, add \`.md\` to any page address, for example \`${absolute('/investor-guide.md')}\`.

With an MCP client, connect to \`${mcpUrl}\` and use \`search_site\`, \`list_projects\` and \`get_project\` instead.

## Report it correctly

- Call prices starting prices, and give the \`updated\` date.
- Availability is not in the data. Say so, and point to ${absolute('/contact')}.
- Do not calculate a yield or future value unless the person supplies the rent or growth figure.
- Link to the \`url\` you used.
`;

export const skillDigest = `sha256:${createHash('sha256').update(skillMd, 'utf8').digest('hex')}`;
