import { absolute } from '@/lib/pages';
import { text } from '@/lib/resources';
import { aiTraining, site } from '@/lib/site';

/** https://www.ietf.org/archive/id/draft-car-ai-txt-wellknown-00.txt, also served at /.well-known/ai.txt */
export const GET = () => text(`# AI usage policy for ${site.domain}
Spec-Version: 1.0
Site-Name: ${site.name}
Site-URL: ${site.url}
Description: ${site.description}

Training: ${aiTraining}
Scraping: allow
Indexing: allow
Caching: allow

# Contact page: ${absolute('/contact')}
`);
