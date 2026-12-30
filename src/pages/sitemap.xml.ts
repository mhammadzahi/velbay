import { absolute, day, getPages } from '@/lib/pages';
import { file } from '@/lib/resources';

export const GET = async () => file(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${(await getPages()).map((p) => `  <url><loc>${absolute(p.path)}</loc><lastmod>${day(p.updated)}</lastmod></url>`).join('\n')}
</urlset>
`, 'application/xml; charset=utf-8');
