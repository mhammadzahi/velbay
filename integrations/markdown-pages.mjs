import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';
import { join } from 'node:path';
import { toString } from 'hast-util-to-string';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';

const el = (tagName, ...children) => ({ type: 'element', tagName, properties: {}, children: children.map((c) => (typeof c === 'string' ? { type: 'text', value: c } : c)) });
const link = (label, href) => ({ ...el('a', label), properties: { href } });
const classes = (n) => [n.properties?.className ?? []].flat();
const DROP = new Set(['script', 'style', 'svg', 'nav', 'fieldset', 'template']);

/** Reads the finished page, so the Markdown always says what the page says. */
function clean({ url: canonical }) {
  return (tree) => {
    visit(tree, 'element', (node, i, parent) => {
      const p = node.properties ?? {};
      const swap = (...nodes) => { parent.children.splice(i, 1, ...nodes); return [SKIP, i + (nodes.length ? 1 : 0)]; };
      if ('dataCalc' in p) return swap(el('p', link('Use the interactive calculator on the web page', `${canonical}#calculator`)));
      if ('dataLead' in p) return swap(el('p', link('Send an enquiry with the form on the web page', `${canonical}#enquire`)));
      // sm:hidden repeats table cells for phones.
      if (DROP.has(node.tagName) || p.ariaHidden === 'true' || p.ariaLive || classes(node).includes('sm:hidden')) return swap();
    });
    visit(tree, 'element', (node, i, parent) => {
      const p = node.properties;
      if (node.tagName === 'picture') { parent.children[i] = node.children.find((c) => c.tagName === 'img'); return [SKIP, i]; }
      if (node.tagName === 'img') p.src = new URL(p.src, canonical).href;
      if (node.tagName === 'a' && p.href) p.href = new URL(p.href, canonical).href;
      if ('dataMetric' in p) {
        const [value, ...rest] = node.children.filter((c) => c.type === 'element').map(toString);
        parent.children[i] = el('p', el('strong', value), `: ${rest.map((t) => t.replace(/\.?$/, '.')).join(' ')}`);
        return SKIP;
      }
      if (node.tagName === 'details') node.tagName = 'div';
      if (node.tagName === 'summary') { parent.children.splice(i, 1, ...node.children); return i; }
      if (node.tagName === 'figcaption') node.tagName = 'p';
      if (node.tagName === 'table') {
        const at = node.children.findIndex((c) => c.tagName === 'caption');
        if (at >= 0) {
          const [caption] = node.children.splice(at, 1);
          parent.children.splice(i, 0, el('p', el('strong', toString(caption))));
          return i + 1;
        }
      }
      if (node.tagName === 'dl') {
        const items = [];
        let term = '';
        visit(node, 'element', (n) => {
          if (n.tagName === 'dt') term = toString(n);
          if (n.tagName === 'dd') items.push(el('li', `${term}: ${toString(n)}`));
        });
        parent.children[i] = el('ul', ...items);
        return SKIP;
      }
      if (node.tagName === 'li') visit(node, 'element', (n) => { if (n.tagName === 'h3') { n.tagName = 'p'; n.children = [el('strong', toString(n))]; } });
      // Stacked lines inside one cell or heading need a separator once the layout is gone.
      if (node.tagName === 'span' && classes(node).includes('block')) {
        const before = parent.children.slice(0, i).map(toString).join('');
        if (before.trim() && !/\s$/.test(before)) { parent.children.splice(i, 0, { type: 'text', value: ': ' }); return i + 2; }
      }
    });
  };
}

const attr = (html, re) => html.match(re)?.[1].replace(/&amp;/g, '&').replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, name) => attr(html, new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));

async function toMarkdown(html) {
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const info = {
    title: attr(html, /<title>([^<]*)<\/title>/),
    description: meta(html, 'description'),
    url: canonical,
    author: meta(html, 'author'),
    published: meta(html, 'article:published_time'),
    updated: meta(html, 'article:modified_time'),
    language: attr(html, /<html lang="([^"]*)"/),
  };
  const missing = Object.keys(info).filter((k) => !info[k]);
  if (missing.length) throw new Error(`${canonical}: no ${missing.join(', ')} for the Markdown frontmatter`);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
  const body = String(await unified().use(rehypeParse, { fragment: true }).use(clean, info).use(rehypeRemark).use(remarkGfm).use(remarkStringify, { bullet: '-', rule: '-' }).process(main));
  const plain = new Set(['url', 'published', 'updated', 'language']);
  return { info, body, text: `---\n${Object.entries(info).map(([k, v]) => `${k}: ${plain.has(k) ? v : JSON.stringify(v)}`).join('\n')}\n---\n\n${body}` };
}

const brotli = promisify(brotliCompress);
const gz = promisify(gzip);

/** After the build: a .md beside every indexable page, llms-full.txt, and .br/.gz copies for server.mjs. */
export default function markdownPages() {
  return {
    name: 'velbay:markdown-pages',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('index.html')).sort((a, b) => a.length - b.length);
        const pages = [];
        for (const f of files) {
          const html = await readFile(join(root, f), 'utf8');
          if (!html.includes('type="text/markdown"')) continue; // SEO.astro links the .md from indexable pages only
          const md = await toMarkdown(html);
          await writeFile(join(root, f === 'index.html' ? 'index.md' : f.replace(/[\\/]index\.html$/, '.md')), md.text);
          pages.push(md);
        }
        await writeFile(join(root, 'llms-full.txt'), `# Velbay: full text\n\n> Every page of ${new URL(pages[0].info.url).host}, taken from the pages themselves.\n\n${pages.map((p) => `---\n\nSource: ${p.info.url}\nUpdated: ${p.info.updated}\n\n${p.body}`).join('\n')}`);

        const texts = (await readdir(root, { recursive: true, withFileTypes: true })).filter((e) => e.isFile() && !/\.(jpg|webp|png|ico|woff2?|br|gz)$/.test(e.name)).map((e) => join(e.parentPath, e.name));
        await Promise.all(texts.map(async (f) => {
          const raw = await readFile(f);
          if (raw.length < 600) return;
          await writeFile(`${f}.br`, await brotli(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }));
          await writeFile(`${f}.gz`, await gz(raw, { level: 9 }));
        }));
        logger.info(`${pages.length} pages as Markdown, llms-full.txt, ${texts.length} files compressed`);
      },
    },
  };
}
