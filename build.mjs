// Build: node build.mjs  ->  writes the static site to /dist
// No dependencies. Text lives in src/content/<lang>.json, layout in src/sections/*.mjs, stock in src/products.json.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { homePage, privacyPage, shopPage, productPage, cityPage, notFoundPage } from './src/page.mjs';
import { visibleProducts, fullName, euro } from './src/shop.mjs';
import { validateProducts, validateContent } from './src/validate.mjs';
import { llmsTxt } from './src/llms.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const config = readJson('src/config.json');
const langDir = (lang) => (lang === config.defaultLanguage ? '' : `${lang}/`);
const content = Object.fromEntries(config.languages.map((l) => [l, readJson(`src/content/${l}.json`)]));
const products = readJson('src/products.json').items;

// Stop before building if products.json or the content files contain mistakes.
const problems = [...validateProducts(products, root), ...validateContent(content)];
if (problems.length) {
  console.error('Build stopped, please fix:\n- ' + problems.join('\n- '));
  process.exit(1);
}

// Every page: its folder (relative to the language root) and its renderer.
// Product pages come from src/products.json (hidden products get no page); city pages from "cityPages" in the content.
const PAGES = [
  { kind: 'home', dir: '', render: homePage, priority: '1.0' },
  { kind: 'shop', dir: 'shop/', render: shopPage, priority: '0.9' },
  ...content[config.defaultLanguage].cityPages.items.map((cp) => ({ kind: 'city', dir: `${cp.slug}/`, render: cityPage, citySlug: cp.slug, priority: '0.8' })),
  ...visibleProducts(products).map((product) => ({ kind: 'product', dir: `shop/${product.slug}/`, render: productPage, product, priority: product.status === 'sold' ? '0.3' : '0.7' })),
  { kind: 'privacy', dir: 'privacy/', render: privacyPage, priority: '0.2' },
];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, 'public'), dist, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
// Version stamp for CSS/JS, so visitors get the new files right after a change (no stale cache).
config.assetVersion = createHash('sha256')
  .update(['assets/css/site.css', 'assets/js/site.js', 'assets/js/early.js'].map((f) => readFileSync(join(root, 'public', f))).join(''))
  .digest('hex')
  .slice(0, 10);
const sitemap = [];
for (const lang of config.languages) {
  const c = content[lang];
  const otherLang = config.languages.find((l) => l !== lang);
  for (const page of PAGES) {
    const rel = langDir(lang) + page.dir; // e.g. "", "shop/", "en/", "en/shop/21056-taj-mahal/"
    const depth = rel.split('/').filter(Boolean).length;
    const up = '../'.repeat(depth); // relative paths work on any host or sub-folder
    const toLangRoot = '../'.repeat(page.dir.split('/').filter(Boolean).length);
    const ctx = {
      config,
      c,
      lang,
      kind: page.kind,
      base: up,
      path: '/' + rel,
      langRoot: '/' + langDir(lang),
      pathFor: (l) => '/' + langDir(l) + page.dir,
      otherLang,
      homeHref: toLangRoot || './',
      anchorBase: page.kind === 'home' ? '' : toLangRoot || './',
      privacyHref: (toLangRoot || '') + 'privacy/',
      shopHref: (toLangRoot || '') + 'shop/',
      cityHref: (slug) => (toLangRoot || '') + slug + '/',
      otherLangHref: up + langDir(otherLang) + page.dir || './',
      products,
      product: page.product,
      city: page.citySlug && c.cityPages.items.find((x) => x.slug === page.citySlug),
    };
    const outDir = join(dist, rel);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'index.html'), page.render(ctx));
    sitemap.push({ loc: config.siteUrl + '/' + rel, priority: page.priority, alternates: config.languages.map((l) => [l, config.siteUrl + ctx.pathFor(l)]) });
  }
}

// 404 page: served by GitHub Pages for any unknown URL, at any depth, so it uses absolute links.
{
  const lang = config.defaultLanguage;
  const otherLang = config.languages.find((l) => l !== lang);
  const ctx = {
    config, c: content[lang], lang, kind: 'notfound', base: '/', path: '/404.html', langRoot: '/',
    pathFor: (l) => '/' + langDir(l), otherLang, homeHref: '/', anchorBase: '/', privacyHref: '/privacy/', shopHref: '/shop/',
    cityHref: (slug) => `/${slug}/`, otherLangHref: '/' + langDir(otherLang), products,
  };
  writeFileSync(join(dist, '404.html'), notFoundPage(ctx));
}

writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.priority}</priority>
${u.alternates.map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`).join('\n')}
  </url>`
  )
  .join('\n')}
</urlset>
`
);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);

// llms.txt: a plain summary of who we are and what we sell, for AI assistants (see llmstxt.org).
writeFileSync(join(dist, 'llms.txt'), llmsTxt({ config, c: content[config.defaultLanguage], en: content.en, products, fullName, euro, visibleProducts }));

console.log(`Built ${sitemap.length} pages + 404 to dist/`);
