import { absolute } from '@/lib/pages';
import { text } from '@/lib/resources';
import { site } from '@/lib/site';

/** RFC 9116. Expires 330 days after the build (the RFC advises under a year), so rebuild at least yearly. */
export const GET = () => {
  const expires = new Date(Date.now() + 330 * 864e5);
  expires.setUTCHours(0, 0, 0, 0);
  return text(`Contact: ${site.securityContact ?? absolute('/contact')}
Expires: ${expires.toISOString().replace('.000', '')}
Preferred-Languages: en
Canonical: ${absolute('/.well-known/security.txt')}
`);
};
