/**
 * Production server. Astro's own handler sends prerendered files before any middleware runs, so the
 * headers, content types, compression and Markdown negotiation for them are done here. Everything
 * else (search, the enquiry form, MCP, A2A, redirects, 404) is passed on to Astro.
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import http from 'node:http';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants, createBrotliCompress, createGzip } from 'node:zlib';

process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const root = fileURLToPath(new URL('./dist/client/', import.meta.url));
if (!existsSync(root)) throw new Error('dist/ is missing. Run "npm run build" first.');
const { handler } = await import('./dist/server/entry.mjs');

const TYPES = {
  html: 'text/html; charset=utf-8', md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8',
  json: 'application/json; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', ico: 'image/x-icon', woff2: 'font/woff2',
};
const CARD = 'application/mcp-server-card+json';
const EXACT = {
  '/.well-known/api-catalog': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
  '/.well-known/ai-catalog.json': 'application/ai-catalog+json',
  '/.well-known/ard.json': 'application/ai-catalog+json',
  '/.well-known/mcp/server-card.json': CARD,
  '/openapi.json': 'application/openapi+json;version=3.1',
};
// Files meant for agents may be read from any origin.
const OPEN = /^\/(\.well-known\/|api\/|mcp\/|openapi\.json|[^/]+\.(txt|md)$)|\.md$/;

/** Every public file, by URL. Lookups never touch the disk, so no request can reach outside dist/client. */
const files = new Map();
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || /\.(br|gz)$/.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const path = `/${relative(root, file).split(sep).join('/')}`;
  const page = path.endsWith('/index.html');
  if (page && readFileSync(file, 'utf8').includes('http-equiv="refresh"')) continue; // a redirect: Astro answers it with a 301
  const url = page ? path.slice(0, -11) || '/' : path;
  const variants = Object.fromEntries(['br', 'gz'].filter((x) => existsSync(`${file}.${x}`)).map((x) => [x, `${file}.${x}`]));
  files.set(url, { file, variants, type: EXACT[path] ?? TYPES[path.split('.').pop()] ?? 'application/octet-stream', page, etag: `"${createHash('sha256').update(readFileSync(file)).digest('base64url').slice(0, 22)}"` });
}
files.set('/mcp/server-card', files.get('/.well-known/mcp/server-card.json')); // the address the MCP spec recommends

/** Endpoints for agents that take POST only: no Markdown version and no compression. */
const RPC = new Set(['/mcp', '/a2a']);

const markdownFor = (path) => files.get(path === '/' ? '/index.md' : `${path}.md`);

/** Quality an Accept or Accept-Encoding header gives a value it names outright; 0 when it is only covered by a wildcard. */
const quality = (accept, type) => {
  const part = accept.split(',').map((s) => s.trim().toLowerCase()).find((s) => s.split(';')[0].trim() === type);
  if (!part) return 0;
  const q = Number(part.match(/;\s*q=([\d.]+)/)?.[1] ?? 1);
  return Number.isFinite(q) ? q : 0;
};
/** Browsers never name text/markdown, so they always get HTML. */
const wantsMarkdown = (req) => {
  const accept = req.headers.accept ?? '';
  const q = quality(accept, 'text/markdown');
  return q > 0 && q >= quality(accept, 'text/html');
};

/** The best encoding the client takes: br, gz or undefined. */
const encodingFor = (req) => {
  const accepts = req.headers['accept-encoding'] ?? '';
  return ['br', 'gz'].find((x) => quality(accepts, x === 'br' ? 'br' : 'gzip') > 0);
};

/** Compresses text that Astro renders on request, such as search results. */
function compress(req, res) {
  const encoding = encodingFor(req);
  if (!encoding || req.method !== 'GET') return;
  const { writeHead, write, end } = res;
  let zip;
  res.writeHead = (status, ...rest) => {
    const headers = rest.find((r) => typeof r === 'object') ?? {};
    const type = Object.entries(headers).find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? res.getHeader('content-type') ?? '';
    if (/^(text\/(html|markdown)|application\/json)/.test(type)) {
      zip = encoding === 'br' ? createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : createGzip();
      zip.on('data', (c) => write.call(res, c)).on('end', () => end.call(res)).on('error', () => res.destroy());
      res.appendHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Encoding', encoding === 'br' ? 'br' : 'gzip');
    }
    return writeHead.call(res, status, ...rest);
  };
  res.write = (chunk, ...rest) => (zip ? zip.write(chunk, ...rest) : write.call(res, chunk, ...rest));
  res.end = (chunk, ...rest) => {
    if (!res.headersSent) res.writeHead(res.statusCode);
    if (!zip) return end.call(res, chunk, ...rest);
    zip.end(typeof chunk === 'function' ? undefined : chunk);
    return res;
  };
}

function send(req, res, entry, { status = 200, vary = [], headers = {} } = {}) {
  const best = encodingFor(req);
  const encoding = best && entry.variants[best] ? best : undefined;
  const file = encoding ? entry.variants[encoding] : entry.file;
  const etag = encoding ? entry.etag.replace(/"$/, `-${encoding}"`) : entry.etag;
  if (Object.keys(entry.variants).length) vary.push('Accept-Encoding');
  const all = {
    'Content-Type': entry.type, ETag: etag, 'X-Content-Type-Options': 'nosniff',
    ...(encoding && { 'Content-Encoding': encoding === 'gz' ? 'gzip' : 'br' }), ...(vary.length && { Vary: vary.join(', ') }), ...headers,
  };
  if (status === 200 && req.headers['if-none-match']?.split(',').some((t) => t.trim().replace(/^W\//, '') === etag)) {
    res.writeHead(304, all).end();
    return;
  }
  res.writeHead(status, { ...all, 'Content-Length': statSync(file).size });
  if (req.method === 'HEAD') return void res.end();
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

const missingMarkdown = (req, res) => {
  const body = '# Not found\n\nNo page has this address. See [the sitemap](/sitemap.md) or [search](/search.md).\n';
  res.writeHead(404, { 'Content-Type': TYPES.md, 'Content-Length': Buffer.byteLength(body), Vary: 'Accept', 'X-Content-Type-Options': 'nosniff' });
  res.end(req.method === 'HEAD' ? undefined : body);
};

const DISCOVERY = '</.well-known/api-catalog>; rel="api-catalog", </llms.txt>; rel="describedby"; type="text/plain", </.well-known/ai-catalog.json>; rel="ai-catalog"; type="application/ai-catalog+json"';

const server = http.createServer((req, res) => {
  // Browsers then use HTTPS only, for a year. Nginx sets the forwarded scheme, so local HTTP is not affected.
  if (req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  let path;
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': TYPES.txt }).end('Bad request');
    return;
  }
  const open = OPEN.test(path) && path !== '/api/enquiry';
  if (req.method === 'OPTIONS' && open) {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, If-None-Match', 'Access-Control-Max-Age': '86400' }).end();
    return;
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    const entry = files.get(path);
    if (entry?.page) {
      const md = markdownFor(path);
      const markdownPath = path === '/' ? '/index.md' : `${path}.md`;
      const asMarkdown = md && wantsMarkdown(req);
      return send(req, res, asMarkdown ? md : entry, {
        vary: md ? ['Accept'] : [],
        headers: {
          'Cache-Control': 'public, max-age=0, must-revalidate',
          Link: md && !asMarkdown ? `${DISCOVERY}, <${markdownPath}>; rel="alternate"; type="text/markdown"` : DISCOVERY,
          ...(asMarkdown && { 'Content-Location': markdownPath }),
        },
      });
    }
    if (entry) {
      return send(req, res, entry, {
        headers: {
          'Cache-Control': path.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : `public, max-age=${open ? 3600 : 86400}`,
          ...(open && { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': 'Content-Type, If-None-Match', 'Access-Control-Expose-Headers': 'ETag' }),
          ...(path.endsWith('.md') && { 'X-Robots-Tag': 'noindex' }), // the HTML page is the one to index
          ...(path === '/.well-known/api-catalog' && { Link: '</.well-known/api-catalog>; rel="api-catalog"' }),
        },
      });
    }
    if (path === '/search') {
      if (wantsMarkdown(req)) req.url = req.url.replace(/^\/search/, '/search.md');
      res.setHeader('Link', DISCOVERY);
    } else if (path.endsWith('.md') && path !== '/search.md') return missingMarkdown(req, res);
    else if (!path.startsWith('/api/') && !RPC.has(path) && wantsMarkdown(req) && path !== '/inquire') return missingMarkdown(req, res);
    if (!RPC.has(path)) {
      if (!path.startsWith('/api/')) res.setHeader('Vary', 'Accept');
      compress(req, res);
    }
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return handler(req, res);
});

const port = Number(process.env.PORT ?? 4321);
const host = process.env.HOST ?? 'localhost';
server.listen(port, host, () => console.log(`Velbay is on http://${host}:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { server.close(() => process.exit(0)); server.closeIdleConnections(); });
