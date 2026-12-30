import type { APIRoute } from 'astro';
import { agentsMd, authMd } from '@/lib/docs/agents';
import { absolute, day, getPages, markdownPath } from '@/lib/pages';
import { list, markdown, resources } from '@/lib/resources';
import { site } from '@/lib/site';

const sitemapMd = async () => `# ${site.name} sitemap

## Pages

${list((await getPages()).map((p) => `[${p.name}](${absolute(p.path)}): ${p.summary}. Updated ${day(p.updated)}. [Markdown](${absolute(markdownPath(p.path))})`))}
- [Search](${absolute('/search')}): search every page

## Files and services

${list(resources.map((r) => `[${r.name}](${absolute(r.path)}): ${r.text}`))}
`;

/** Site-wide Markdown files. Each page's own .md is written by integrations/markdown-pages.mjs. */
const docs: Record<string, () => string | Promise<string>> = {
  AGENTS: agentsMd,
  agents: agentsMd,
  auth: () => authMd,
  sitemap: sitemapMd,
};
export const getStaticPaths = () => Object.keys(docs).map((name) => ({ params: { name } }));
export const GET: APIRoute = async ({ params }) => markdown(await docs[params.name!]());
