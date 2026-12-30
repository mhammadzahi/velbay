import { absolute } from '@/lib/pages';
import { text } from '@/lib/resources';
import { aiTraining } from '@/lib/site';

export const GET = () => text(`User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=${aiTraining === 'allow' ? 'yes' : 'no'}
Allow: /
Disallow: /api/enquiry
Disallow: /thank-you

Sitemap: ${absolute('/sitemap.xml')}
`);
