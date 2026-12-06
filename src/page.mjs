// Assembles full pages. To add, remove or reorder homepage sections, edit HOME.
import { esc, socials } from './lib.mjs';
import header from './sections/header.mjs';
import hero from './sections/hero.mjs';
import steps from './sections/steps.mjs';
import buy from './sections/buy.mjs';
import pricing from './sections/pricing.mjs';
import photos from './sections/photos.mjs';
import faq from './sections/faq.mjs';
import cta from './sections/cta.mjs';
import privacy from './sections/privacy.mjs';
import footer from './sections/footer.mjs';
import { shopTeaser, shopSection, productSection, productJsonLd, fullName, euro } from './shop.mjs';

const HOME = [hero, steps, buy, pricing, shopTeaser, photos, faq, cta];

// Content Security Policy: the browser only runs our own scripts and only talks to our own visit counter.
// (GitHub Pages cannot send security headers, so this goes in a <meta> tag.)
const csp = (config) =>
  [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    `img-src 'self' data:${config.goatcounter ? ` https://${config.goatcounter}.goatcounter.com` : ''}`,
    `connect-src 'self'${config.goatcounter ? ` https://${config.goatcounter}.goatcounter.com` : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://wa.me",
    'upgrade-insecure-requests',
  ].join('; ');

/** JSON-LD safe for inline <script>: "<" escaped so content can never close the tag. */
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const head = (ctx, { title, description, jsonLd: pageJsonLd }) => {
  const { c, config, base } = ctx;
  const url = config.siteUrl + ctx.path;
  const alternates = config.languages
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${config.siteUrl}${ctx.pathFor(l)}">`)
    .join('\n  ');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: config.brand,
    url: config.siteUrl,
    telephone: '+' + config.whatsappNumber,
    areaServed: config.areas || config.city,
    description: c.meta.description,
    email: config.email || undefined,
    sameAs: socials(ctx).map((s) => s.href),
  };
  return `<!doctype html>
<html lang="${c.meta.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${csp(config)}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  ${alternates}
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(c.meta.ogTitle)}">
  <meta property="og:description" content="${esc(c.meta.description)}">
  <meta property="og:image" content="${config.siteUrl}/assets/brand/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="${c.meta.lang === 'nl' ? 'nl_NL' : 'en_GB'}">
  <meta property="og:site_name" content="${esc(config.brand)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#13213A">
  <link rel="icon" href="${base}assets/brand/logo-mark.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${base}assets/brand/apple-touch-icon.png">
  <link rel="preload" href="${base}assets/fonts/bricolage-grotesque-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}assets/fonts/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}assets/css/site.css">
  <script src="${base}assets/js/early.js"></script>
  ${ctx.kind === 'home' ? ld(jsonLd) : ''}
  ${pageJsonLd ? [].concat(pageJsonLd).map(ld).join('\n  ') : ''}
  ${config.goatcounter ? `<meta name="goatcounter" content="${esc(config.goatcounter)}">` : ''}
</head>
<body>`;
};

const shell = (ctx, meta, sections) =>
  `${head(ctx, meta)}
${header(ctx)}
<main id="main">
${sections.map((s) => s(ctx)).join('\n')}
</main>
${footer(ctx)}
<script src="${ctx.base}assets/js/site.js" defer></script>
</body>
</html>
`;

export const homePage = (ctx) => shell(ctx, { title: ctx.c.meta.title, description: ctx.c.meta.description }, HOME);

export const privacyPage = (ctx) =>
  shell(ctx, { title: ctx.c.privacyPage.metaTitle, description: ctx.c.meta.description }, [privacy]);

export const shopPage = (ctx) =>
  shell(ctx, { title: ctx.c.shop.metaTitle, description: ctx.c.shop.metaDescription }, [shopSection]);

export const productPage = (ctx) => {
  const p = ctx.product;
  const price = euro(p.price, ctx.lang);
  return shell(
    ctx,
    {
      title: ctx.c.shop.productMetaTitle.replace('{product}', fullName(p, ctx.lang)).replace('{price}', price),
      description: ctx.c.shop.productMetaDescription.replace('{product}', fullName(p, ctx.lang)).replace('{price}', price),
      jsonLd: productJsonLd(ctx, p),
    },
    [productSection]
  );
};
