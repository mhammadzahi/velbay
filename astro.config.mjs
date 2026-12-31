import { loadEnv } from 'vite';
import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import node from '@astrojs/node';
import markdownPages from './integrations/markdown-pages.mjs';

// The one place the public address is set. Every canonical, sitemap, feed and discovery
// file is built from it, so a change needs a rebuild.
const { SITE_URL = 'https://velbay.com' } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'SITE_');
const site = new URL(SITE_URL);
if (site.protocol !== 'https:' || site.pathname !== '/') throw new Error(`SITE_URL must be an https origin, got "${SITE_URL}"`);
const host = site.hostname.replace(/^www\./, '');

// Every page is prerendered to static HTML. Only search, the enquiry form, MCP and A2A run on the server.
export default defineConfig({
  site: site.origin,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory', inlineStylesheets: 'always' },
  adapter: node({ mode: 'standalone' }),
  devToolbar: { enabled: false },
  // Hosts the enquiry form may be submitted from. Posts on any other host are refused
  // with a 403, so add staging domains here before testing the form on them.
  security: {
    allowedDomains: [
      { hostname: host, protocol: 'https' },
      { hostname: `www.${host}`, protocol: 'https' },
      { hostname: 'localhost' },
    ],
  },
  integrations: [mdx(), markdownPages()],
  redirects: { '/inquire': '/contact' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  env: {
    schema: {
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', default: 587 }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
