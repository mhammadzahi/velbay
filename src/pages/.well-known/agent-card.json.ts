import { a2aVersion, inputModes, outputModes } from '@/lib/a2a';
import { absolute } from '@/lib/pages';
import { a2aDescription, a2aTitle, a2aUrl, json, version } from '@/lib/resources';
import { site } from '@/lib/site';

/** A2A Agent Card, sections 4.4 and 8.2: https://a2a-protocol.org/latest/specification/ */
export const GET = () => json({
  name: a2aTitle,
  description: `${a2aDescription} Replies are matched from the site's own pages, not written by an AI model. No sign-in; do not send personal data.`,
  supportedInterfaces: [{ url: a2aUrl, protocolBinding: 'JSONRPC', protocolVersion: a2aVersion }],
  provider: { organization: site.name, url: site.url },
  version,
  documentationUrl: absolute('/AGENTS.md'),
  iconUrl: absolute('/icon.png'),
  capabilities: { streaming: false, pushNotifications: false, extendedAgentCard: false },
  defaultInputModes: inputModes,
  defaultOutputModes: outputModes,
  skills: [
    {
      id: 'homes-and-prices',
      name: 'Projects, homes and prices',
      description: 'Lists projects, home types, sizes and starting prices in AED, with the date they were updated. Availability is not published.',
      tags: ['real estate', 'abu dhabi', 'off-plan', 'prices'],
      examples: ['Which projects do you have?', 'How much is a two-bedroom apartment?'],
    },
    {
      id: 'payment-plans',
      name: 'Payment plans',
      description: 'Gives the dated payment schedule, with the amount of each instalment for a home at its starting price.',
      tags: ['real estate', 'payment plan', 'off-plan'],
      examples: ['Show the payment plan for a townhouse', 'What deposit is needed?'],
    },
    {
      id: 'buying-guidance',
      name: 'Buying in Abu Dhabi',
      description: 'Finds passages on this site about fees, amenities, Al Reem Island, Golden Visa rules, tax and ADGM law, with links.',
      tags: ['abu dhabi', 'golden visa', 'tax', 'adgm'],
      examples: ['Does an off-plan home qualify for the Golden Visa?', 'Which schools are near Al Reem Island?'],
    },
  ],
});
