import type { APIRoute } from 'astro';
import { handle, rpcError } from '@/lib/a2a';
import { rateLimit } from '@/lib/rate-limit';
import { a2aLimit } from '@/lib/resources';

export const prerender = false;

const MAX_BYTES = 16 * 1024;
const waitFor = rateLimit(a2aLimit, 60);
const reply = (body: unknown, status = 200, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

/** The body as text, or undefined once it is larger than allowed. */
async function read(request: Request) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    if ((size += chunk.length) > MAX_BYTES) return;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  // Nginx overwrites X-Real-IP, so visitors can't choose it. Without a proxy the socket address is used.
  const wait = waitFor(request.headers.get('x-real-ip') ?? clientAddress);
  if (wait) return reply(rpcError('RATE_LIMITED'), 429, { 'Retry-After': String(wait) });
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(rpcError('INVALID_REQUEST', null, 'Send Content-Type: application/json.'), 415);
  try {
    const body = await read(request);
    if (body === undefined) return reply(rpcError('INVALID_REQUEST', null, `The body is larger than ${MAX_BYTES} bytes.`), 413);
    return reply(await handle(body, request.headers.get('a2a-version') ?? url.searchParams.get('A2A-Version')));
  } catch (e) {
    console.error('[a2a]', e instanceof Error ? e.name : 'error'); // never the message, which could hold what was sent
    return reply(rpcError('INTERNAL'), 500);
  }
};

export const ALL: APIRoute = () => reply(rpcError('INVALID_REQUEST', null, 'Send JSON-RPC 2.0 requests by POST.'), 405, { Allow: 'POST' });
