import type { APIRoute } from 'astro';
import { absolute } from '@/lib/pages';
import { search } from '@/lib/search';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const query = url.searchParams.get('q')?.trim() ?? '';
  const limit = Number(url.searchParams.get('limit') ?? 10);
  const reply = (body: unknown, status = 200) =>
    Response.json(body, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store' } });
  if (!query || query.length > 200) return reply({ error: 'Send q, between 1 and 200 characters.' }, 400);
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) return reply({ error: 'limit must be a whole number from 1 to 20.' }, 400);
  const results = (await search(query, limit)).map(({ path, ...hit }) => ({ ...hit, url: absolute(path) }));
  return reply({ query, results });
};
