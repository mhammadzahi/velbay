import type { APIRoute } from 'astro';
import { absolute } from '@/lib/pages';
import { search } from '@/lib/search';
import { markdown } from '@/lib/resources';
import { site } from '@/lib/site';

export const prerender = false;

/** Search results as Markdown, also served when /search is asked for text/markdown. */
export const GET: APIRoute = async ({ url }) => {
  const query = (url.searchParams.get('q') ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const hits = query ? await search(query) : [];
  const title = query ? `Search: ${query}` : 'Search Velbay';
  return markdown(`---
title: ${JSON.stringify(title)}
description: "Search results from ${site.domain}"
url: ${absolute(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`)}
author: ${site.author}
language: en
---

# ${title.replace(/([\\`*_[\]<>#|])/g, '\\$1')}

${!query ? `Add \`?q=\` and your words to the address, for example ${absolute('/search.md?q=payment+plan')}` : hits.map((h) => `## [${h.title}](${absolute(h.path)})\n\n${h.text}`).join('\n\n') || 'Nothing found.'}
`);
};
