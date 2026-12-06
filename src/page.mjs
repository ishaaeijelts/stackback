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
import { shopTeaser, shopSection, productSection, productJsonLd, shopJsonLd, faqJsonLd, fullName, euro, photoUrl } from './shop.mjs';
import city from './sections/city.mjs';
import notFound from './sections/notfound.mjs';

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

const head = (ctx, { title, description, jsonLd: pageJsonLd, image, ogType = 'website', noindex = false }) => {
  const { c, config, base } = ctx;
  const url = config.siteUrl + ctx.path;
  const alternates = config.languages
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${config.siteUrl}${ctx.pathFor(l)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${config.siteUrl}${ctx.pathFor(config.defaultLanguage)}">`)
    .join('\n  ');
  // Who we are, for Google and AI assistants: a local business that buys and sells second-hand LEGO.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'Store'],
    '@id': config.siteUrl + '/#business',
    name: config.brand,
    url: config.siteUrl,
    logo: config.siteUrl + '/assets/brand/avatar-1024.png',
    image: config.siteUrl + '/assets/brand/og-image.png',
    telephone: '+' + config.whatsappNumber,
    email: config.email || undefined,
    description: c.meta.description,
    slogan: c.meta.ogTitle,
    areaServed: (config.areas || [config.city]).map((name) => ({ '@type': 'City', name })),
    address: { '@type': 'PostalAddress', addressLocality: config.city, addressCountry: 'NL' },
    priceRange: '€',
    paymentAccepted: c.meta.paymentAccepted,
    knowsAbout: c.meta.knowsAbout,
    sameAs: socials(ctx).map((s) => s.href),
  };
  const ogImage = image || `${config.siteUrl}/assets/brand/og-image.png`;
  return `<!doctype html>
<html lang="${c.meta.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${csp(config)}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  ${config.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(config.googleSiteVerification)}">` : ''}
  ${alternates}
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(ctx.kind === 'home' ? c.meta.ogTitle : title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${ogImage}">
  ${image ? '' : '<meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">'}
  <meta property="og:locale" content="${c.meta.lang === 'nl' ? 'nl_NL' : 'en_GB'}">
  <meta property="og:site_name" content="${esc(config.brand)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#13213A">
  <link rel="icon" href="${base}assets/brand/logo-mark.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${base}assets/brand/apple-touch-icon.png">
  <link rel="preload" href="${base}assets/fonts/bricolage-grotesque-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}assets/fonts/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}assets/css/site.css?v=${config.assetVersion}">
  <script src="${base}assets/js/early.js?v=${config.assetVersion}"></script>
  ${ctx.kind === 'home' || ctx.kind === 'city' ? ld(jsonLd) + (ctx.kind === 'city' ? '' : '\n  ' + ld(faqJsonLd(ctx, c.faq.items))) : ''}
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
<script src="${ctx.base}assets/js/site.js?v=${ctx.config.assetVersion}" defer></script>
</body>
</html>
`;

export const homePage = (ctx) => shell(ctx, { title: ctx.c.meta.title, description: ctx.c.meta.description }, HOME);

export const privacyPage = (ctx) =>
  shell(ctx, { title: ctx.c.privacyPage.metaTitle, description: ctx.c.meta.description }, [privacy]);

export const shopPage = (ctx) =>
  shell(ctx, { title: ctx.c.shop.metaTitle, description: ctx.c.shop.metaDescription, jsonLd: shopJsonLd(ctx) }, [shopSection]);

/** Landing page per pickup city ("LEGO verkopen in Amsterdam"), reusing the homepage sections. */
export const cityPage = (ctx) =>
  shell(
    ctx,
    { title: ctx.city.metaTitle, description: ctx.city.metaDescription, jsonLd: faqJsonLd(ctx, ctx.city.faq) },
    [city, steps, buy, pricing, shopTeaser, cta]
  );

export const notFoundPage = (ctx) => shell(ctx, { title: ctx.c.notFound.metaTitle, description: ctx.c.meta.description, noindex: true }, [notFound]);

export const productPage = (ctx) => {
  const p = ctx.product;
  const price = euro(p.price, ctx.lang);
  return shell(
    ctx,
    {
      title: ctx.c.shop.productMetaTitle.replace('{product}', fullName(p, ctx.lang)).replace('{price}', price),
      description: ctx.c.shop.productMetaDescription.replace('{product}', fullName(p, ctx.lang)).replace('{price}', price),
      jsonLd: productJsonLd(ctx, p),
      image: p.photos && p.photos.length ? photoUrl(ctx, p, p.photos[0]) : undefined,
      ogType: 'product',
    },
    [productSection]
  );
};
