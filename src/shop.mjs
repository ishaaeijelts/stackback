// Webshop: shop overview, product pages and the homepage teaser.
// Stock lives in src/products.json. Texts in the "shop" block of src/content/<lang>.json.
// Ordering goes via WhatsApp for now (orderHref); online payment (Mollie) can replace that button later.
import { esc, join, icon, brick } from './lib.mjs';

const TONES = ['tangerine', 'mint', 'lilac', 'butter'];
const tone = (p) => TONES[[...p.slug].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TONES.length];

/** Products that are visible in the shop: available first, then reserved, then sold. */
export const visibleProducts = (products) => {
  const order = { available: 0, reserved: 1, sold: 2 };
  return products.filter((p) => p.status in order).sort((a, b) => order[a.status] - order[b.status]);
};

export const euro = (n, lang) =>
  new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

/** "LEGO® Architecture 21056 Taj Mahal" */
/** Product name in the page language (nameEn is optional in products.json). */
export const pname = (p, lang) => (lang === 'en' && p.nameEn) || p.name;
export const fullName = (p, lang) => ['LEGO®', p.theme, p.set, pname(p, lang)].filter(Boolean).join(' ');

const productHref = (ctx, p) => `${ctx.shopHref}${p.slug}/`;
const photoSrc = (ctx, p, file) => `${ctx.base}assets/products/${p.slug}/${file}`;

/** Photo, or a branded placeholder with the set number while there are no photos yet. */
const picture = (ctx, p, cls, eager = false) =>
  p.photos && p.photos.length
    ? `<img class="${cls}" src="${photoSrc(ctx, p, p.photos[0])}" alt="${esc(fullName(p, ctx.lang))}" ${eager ? '' : 'loading="lazy"'} decoding="async">`
    : `<div class="${cls} ph ph--${tone(p)}" aria-hidden="true">${brick('ink')}<span class="ph__set${(p.set || p.theme).length > 9 ? ' ph__set--long' : ''}">${esc(p.set || p.theme)}</span><span class="ph__note">${esc(ctx.c.shop.photoSoon)}</span></div>`;

const badge = (ctx, p) => (p.status === 'available' ? '' : `<span class="badge badge--${p.status}">${esc(ctx.c.shop.status[p.status])}</span>`);

/** WhatsApp order link with a prefilled message naming the product and price. */
export const orderHref = (ctx, p) => {
  const msg = ctx.c.shop.orderMessage.replace('{product}', fullName(p, ctx.lang)).replace('{price}', euro(p.price, ctx.lang));
  return `https://wa.me/${ctx.config.whatsappNumber}?text=${encodeURIComponent(msg)}`;
};

/** The facts about a product as a list of [ok, text]: complete, built, manual, box, condition. */
const facts = (ctx, p) => {
  const f = ctx.c.shop.facts;
  return [
    [p.complete, p.complete ? f.complete : f.incomplete],
    [true, p.built ? f.built : f.unbuilt],
    [p.manual, p.manual ? f.manual : f.noManual],
    [p.box, p.box ? f.box : f.noBox],
    [true, `${f.conditionLabel}: ${f.condition[p.condition] || p.condition}`],
  ];
};

const card = (ctx, p) => `
      <li class="card${p.status === 'sold' ? ' card--sold' : ''}">
        <a class="card__link" href="${productHref(ctx, p)}">
          <div class="card__media">${picture(ctx, p, 'card__img')}${badge(ctx, p)}</div>
          <div class="card__body">
            <p class="card__theme">${esc(['LEGO®', p.theme].filter(Boolean).join(' '))}${p.set ? ` · ${esc(p.set)}` : ''}</p>
            <h3 class="card__title">${esc(pname(p, ctx.lang))}</h3>
            <p class="card__price">${euro(p.price, ctx.lang)}</p>
          </div>
        </a>
      </li>`;

const grid = (ctx, list) => `<ul class="cards">${join(list, (p) => card(ctx, p))}</ul>`;

const assurances = (ctx) => `<ul class="checks shop-assure">${join(ctx.c.shop.assurances, (t) => `<li>${icon.check}<span>${esc(t)}</span></li>`)}</ul>`;

/** Homepage section: a few products for sale + link to the shop. */
export const shopTeaser = (ctx) => {
  const s = ctx.c.shop;
  const list = visibleProducts(ctx.products).filter((p) => p.status === 'available').slice(0, 4);
  if (!list.length) return '';
  return `
<section class="section" id="${s.teaserId}" aria-labelledby="${s.teaserId}-title">
  <div class="wrap">
    <div class="section__head shop-head">
      <div>
        <h2 id="${s.teaserId}-title">${esc(s.teaserTitle)}</h2>
        <p class="lead">${esc(s.teaserIntro)}</p>
      </div>
      <a class="link" href="${ctx.shopHref}">${esc(s.teaserLink)}</a>
    </div>
    ${grid(ctx, list)}
  </div>
</section>`;
};

/** /shop/ overview. */
export const shopSection = (ctx) => {
  const s = ctx.c.shop;
  const list = visibleProducts(ctx.products);
  return `
<section class="section shop">
  <div class="wrap">
    <div class="section__head">
      <h1>${esc(s.title)}</h1>
      <p class="lead">${esc(s.intro)}</p>
      ${assurances(ctx)}
    </div>
    ${list.length ? grid(ctx, list) : `<p>${esc(s.empty)}</p>`}
    <div class="shop-info">
      ${join(s.info, (b) => `<div><h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></div>`)}
    </div>
  </div>
</section>`;
};

/** One product page. */
export const productSection = (ctx) => {
  const s = ctx.c.shop;
  const p = ctx.product;
  const extraPhotos = (p.photos || []).slice(1);
  const note = p.note ? p.note[ctx.lang] || p.note.nl : '';
  const action =
    p.status === 'available'
      ? `<a class="btn btn--go btn--large" href="${orderHref(ctx, p)}" target="_blank" rel="noopener noreferrer" data-goatcounter-click="order-${esc(p.slug)}">${icon.chat}<span>${esc(s.orderButton)}</span></a>
         <p class="muted product__how">${esc(s.orderHow)}</p>`
      : `<p class="product__unavailable">${esc(s.unavailable[p.status])}</p>`;
  return `
<section class="section product">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.shopHref}">${esc(s.navLabel)}</a> <span aria-hidden="true">/</span> <span>${esc(pname(p, ctx.lang))}</span></nav>
    <div class="product__grid">
      <div class="product__media">
        ${picture(ctx, p, 'product__img', true)}${badge(ctx, p)}
        ${extraPhotos.length ? `<div class="product__thumbs">${join(extraPhotos, (f) => `<img src="${photoSrc(ctx, p, f)}" alt="${esc(fullName(p, ctx.lang))}" loading="lazy" decoding="async">`)}</div>` : ''}
      </div>
      <div class="product__info">
        <h1 class="product__title">${esc(fullName(p, ctx.lang))}</h1>
        <p class="product__price">${euro(p.price, ctx.lang)}</p>
        <ul class="checks product__facts">
          ${join(facts(ctx, p), ([ok, t]) => `<li class="${ok ? '' : 'is-no'}">${ok ? icon.check : icon.cross}<span>${esc(t)}</span></li>`)}
        </ul>
        ${note ? `<p>${esc(note)}</p>` : ''}
        <p>${esc(s.checked)}</p>
        <div class="product__action">${action}</div>
        <div class="product__terms">
          ${join(s.info, (b) => `<p><strong>${esc(b.title)}.</strong> ${esc(b.text)}</p>`)}
        </div>
      </div>
    </div>
  </div>
</section>`;
};

/** schema.org Product data so Google can show price and availability. */
export const productJsonLd = (ctx, p) => {
  const availability = { available: 'InStock', reserved: 'LimitedAvailability', sold: 'SoldOut' }[p.status];
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: fullName(p, ctx.lang),
    sku: p.slug,
    mpn: p.set || undefined,
    brand: { '@type': 'Brand', name: 'LEGO' },
    image: (p.photos || []).map((f) => `${ctx.config.siteUrl}/assets/products/${p.slug}/${f}`),
    description: `${fullName(p, ctx.lang)}. ${facts(ctx, p).map(([, t]) => t).join('. ')}.`,
    itemCondition: 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url: ctx.config.siteUrl + ctx.path,
      priceCurrency: 'EUR',
      price: p.price,
      availability: `https://schema.org/${availability}`,
      itemCondition: 'https://schema.org/UsedCondition',
      seller: { '@type': 'Organization', name: ctx.config.brand },
    },
  };
};
