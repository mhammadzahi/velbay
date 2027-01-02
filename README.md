# velbay.com

Astro 5, Tailwind CSS and TypeScript. Pages are prerendered. Search, the enquiry form and the MCP server run on request.

```sh
npm install
npm run dev               # http://localhost:4321
npm run check             # type check
npm run build && npm start
npm run check:endpoints   # requests every public URL: status, content type, syntax
npm run check:schema      # structured data: Schema.org rules, and the same facts as the page
npm run lighthouse        # every page, mobile and desktop, median of 3 (needs: npm i -g lighthouse)
npm run indexnow          # tells Bing and others which pages to fetch (the deploy script does this)
```

The per-page `.md` files and `llms-full.txt` are made from the finished pages, so they exist after a build, not in `npm run dev`.

## Before launch

1. Confirm `SITE_URL` (see `.env.example`). It is read at build time.
2. Set `SMTP_HOST`, `SMTP_USER` and `SMTP_PASS` (see `.env.example`). Enquiries are mailed to `info@velbay.com`. Until they are set, a production build refuses enquiries and tells the visitor so. In development they are printed to the terminal.
3. Fill in phone, WhatsApp, address and licence number in `src/lib/site.ts`. Empty values are left off the site. Check that every `social` profile exists and is yours.
4. Confirm the developer list in `src/lib/developers.ts`, then set `developersConfirmed` to `true`.
5. Set `published` to the launch date.
6. Add any staging domain to `security.allowedDomains` in `astro.config.mjs`, or the form returns 403 there.

`npm start` reads real environment variables, not `.env`. To load the file: `node --env-file=.env server.mjs`.

## Deploy to the server

`deploy_velbay.sh` installs and updates the site on Ubuntu 24.04. It sets up its own Node.js 24, system user, systemd service, Nginx site and Let's Encrypt certificate, and does not touch other sites, the firewall or DNS. It can share the server with the BigTree portal: this site uses port 3001.

**First install**

1. In DNS, point the A records of `velbay.com` and `www.velbay.com` to `181.215.205.192`, set to "DNS only". Remove any AAAA records that point elsewhere.
2. Push the code to the `main` branch on GitHub.
3. Copy the script to the server and run it:

   ```sh
   scp deploy_velbay.sh <user>@181.215.205.192:
   ssh -t <user>@181.215.205.192 sudo bash deploy_velbay.sh
   ```

4. The first run stops and prints a deploy key. Add it on GitHub under Settings, Deploy keys, without write access. Run the script again.
5. Add the SMTP settings, then restart. Until then the enquiry form refuses enquiries.

   ```sh
   sudo nano /etc/velbay/env
   sudo systemctl restart velbay
   ```

**Update**, after pushing to `main`:

```sh
sudo bash /opt/velbay/repo/deploy_velbay.sh --update
```

The new version is built beside the running one and goes live only if the build succeeds. If it does not answer, the previous release comes back. The script then tells IndexNow which pages changed; add `--no-indexnow` to skip that. An update does not rewrite the Nginx site or the service. After changing those in the script, run it without `--update`.

| Setting in `/etc/velbay/env` | Read | After changing it |
| --- | --- | --- |
| `SITE_URL` | When the site is built, and by IndexNow | Run the script with `--update` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `LEAD_FROM`, `LEAD_TO` | When the app starts | `sudo systemctl restart velbay` |

Logs: `sudo journalctl -u velbay -f`. Releases: `/opt/velbay/releases`, about 400 MB each, the last five are kept.

## Production server

Run `node server.mjs` with Node 22 or later, behind HTTPS. Set `HOST=0.0.0.0` if the proxy is on another machine, and `PORT`. Do not run `dist/server/entry.mjs` directly or upload `dist/client` to static hosting: `server.mjs` adds the `Link` headers, content types, compression and Markdown negotiation.

The proxy or CDN in front must:

- pass on `Host`, `Accept`, `Accept-Encoding` and `Origin`, and set `X-Forwarded-Proto` and `X-Forwarded-Host`;
- respect `Vary: Accept`, or not cache HTML. Cloudflare ignores it by default, and could then serve Markdown to a browser;
- not block `/.well-known/` or challenge bots on it;
- limit request rates on `/api/search`, `/mcp`, `/a2a` and `/api/enquiry`. In the app itself only `/a2a` is limited, to 30 requests a minute for each address, so set `X-Real-IP` and overwrite any value the visitor sent.

The Nginx site written by `deploy_velbay.sh` does all of this.

To host on Vercel, Netlify or Cloudflare, swap the `@astrojs/node` adapter for theirs and move the rules in `server.mjs` to that platform's headers and edge functions.

## Where things live

| To change | Edit |
| --- | --- |
| Prices, units, payment plan, amenities, project FAQs | `src/content/projects/<slug>.mdx` |
| A project's page | `src/views/projects/<slug>.astro` |
| Developer logos | `src/lib/developers.ts` |
| Al Reem Island and district figures | `src/content/neighborhoods/*.mdx` |
| Market, tax, visa and ADGM facts | `src/lib/market.ts` |
| Blog articles: text, dates, sources, links | `src/content/blog/<slug>.mdx` |
| Tables calculated from Tower 1 prices in the articles | `src/components/blog/` |
| Home and investor guide questions | `src/lib/faqs.ts` |
| Titles, descriptions and dates of the home, guide, contact and privacy pages | `src/lib/pages.ts` |
| Analytics IDs | `src/lib/site.ts` |
| Cookie banner, and who is asked first | `src/components/Analytics.astro`, with `src/pages/privacy.astro` to match |
| Guidance for AI agents | `src/lib/docs/` |
| Colours and type | `tailwind.config.mjs` |

Change `updated` whenever you change content: it is the sitemap's `lastmod` and the date shown to readers.

The build fails if a payment plan does not total 100%. Structured data, sitemaps, `llms.txt`, the API and every discovery file are generated from the same content.

## Adding a project

Add `src/content/projects/<slug>.mdx` with `emirate: Dubai` or `emirate: Abu Dhabi`, and a page of the same name in `src/views/projects/`. Its address is `/projects/<slug>`. Sitemaps, search, the API and `llms.txt` pick it up. The menu is in `src/lib/site.ts`. A district page is optional: set `area` to its slug. The home page and `site.description` speak of Abu Dhabi only, so revise them with the first Dubai project.

Search research and the launch checklist are in `docs/seo/`.
