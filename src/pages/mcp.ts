import type { APIRoute } from 'astro';
import { originValidationResponse } from '@modelcontextprotocol/server';
import { mcp } from '@/lib/mcp';
import { site } from '@/lib/site';

export const prerender = false;

const host = new URL(site.url).hostname;
/** The MCP spec requires a 403 for unknown browser origins. Clients outside a browser send none. */
export const ALL: APIRoute = async ({ request }) => originValidationResponse(request, [host, 'localhost', '127.0.0.1']) ?? mcp.fetch(request);
