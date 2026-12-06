// Webshop: shop overview, product pages and the homepage teaser.
// Stock lives in src/products.json. Texts in the "shop" block of src/content/<lang>.json.
// Buy button per product, best option first:
//   1. "checkout": a Stripe Payment Link (online payment, iDEAL/card). Set it per product once Stripe is live.
//   2. "vinted":   the Vinted listing (buyer pays safely via Vinted).
//   3. WhatsApp:   always available as an extra option.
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

/** Product name in the page language (nameEn is optional in products.json). */
export const pname = (p, lang) => (lang === 'en' && p.nameEn) || p.name;
/** "LEGO® Architecture 21056 Taj Mahal" */
export const fullName = (p, lang) => ['LEGO®', p.theme, p.set, pname(p, lang)].filter(Boolean).join(' ');

export const productPath = (ctx, p) => `${ctx.langRoot}shop/${p.slug}/`;
const productHref = (ctx, p) => `${ctx.shopHref}${p.slug}/`;
const photoSrc = (ctx, p, file) => `${ctx.base}assets/products/${p.slug}/${file}`;
export const photoUrl = (ctx, p, file) => `${ctx.config.siteUrl}/assets/products/${p.slug}/${file}`;

/** Photo, or a branded placeholder with the set number while there are no photos yet. */
const picture = (ctx, p, cls, eager = false) => {
  if (p.photos && p.photos.length)
    return `<img class="${cls}" src="${photoSrc(ctx, p, p.photos[0])}" alt="${esc(fullName(p, ctx.lang))}" width="1200" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const label = p.set || p.theme;
  return `<div class="${cls} ph ph--${tone(p)}" role="img" aria-label="${esc(fullName(p, ctx.lang))}">${brick('ink')}<span class="ph__set${label.length > 9 ? ' ph__set--long' : ''}">${esc(label)}</span><span class="ph__note">${esc(ctx.c.shop.photoSoon)}</span></div>`;
};

const badge = (ctx, p) => (p.status === 'available' ? '' : `<span class="badge badge--${p.status}">${esc(ctx.c.shop.status[p.status])}</span>`);

/** WhatsApp order link with a prefilled message naming the product, price and page. */
export const orderHref = (ctx, p) => {
  const msg = ctx.c.shop.orderMessage
    .replace('{product}', fullName(p, ctx.lang))
    .replace('{price}', euro(p.price, ctx.lang))
    .replace('{url}', ctx.config.siteUrl + productPath(ctx, p));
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

/** Short chips on cards: what makes this set stand out. */
const chips = (ctx, p) => {
  const f = ctx.c.shop.chips;
  return [p.complete && f.complete, p.manual && f.manual, p.box && f.box].filter(Boolean);
};

const card = (ctx, p) => `
      <li class="card${p.status === 'sold' ? ' card--sold' : ''}" data-theme="${esc(p.theme || '')}" data-price="${p.price}" data-status="${p.status}">
        <a class="card__link" href="${productHref(ctx, p)}">
          <div class="card__media">${picture(ctx, p, 'card__img')}${badge(ctx, p)}</div>
          <div class="card__body">
            <p class="card__theme">${esc(['LEGO®', p.theme].filter(Boolean).join(' '))}${p.set ? ` · ${esc(p.set)}` : ''}</p>
            <h3 class="card__title">${esc(pname(p, ctx.lang))}</h3>
            ${chips(ctx, p).length ? `<p class="card__chips">${join(chips(ctx, p), (t) => `<span>${esc(t)}</span>`)}</p>` : ''}
            <p class="card__price">${euro(p.price, ctx.lang)}</p>
          </div>
        </a>
      </li>`;

const grid = (ctx, list, attrs = '') => `<ul class="cards" ${attrs}>${join(list, (p) => card(ctx, p))}</ul>`;

const assurances = (ctx) => `<ul class="checks shop-assure">${join(ctx.c.shop.assurances, (t) => `<li>${icon.check}<span>${esc(t)}</span></li>`)}</ul>`;

const fillCost = (ctx, t) => t.replaceAll('{cost}', euro(ctx.config.shippingCost, ctx.lang));

/** Buyer FAQ (shop page) and its schema.org data. */
const buyerFaq = (ctx) => `
    <div class="shop-faq faq">
      <h2>${esc(ctx.c.shop.faqTitle)}</h2>
      <div class="faq__list">
        ${join(ctx.c.shop.faq, (it) => `<details class="qa"><summary>${esc(it.q)}</summary><p>${esc(fillCost(ctx, it.a))}</p></details>`)}
      </div>
    </div>`;
export const faqJsonLd = (ctx, items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: fillCost(ctx, it.a) } })),
});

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

/** /shop/ overview with theme filter and sorting (filter/sort need JavaScript; without it you see everything). */
export const shopSection = (ctx) => {
  const s = ctx.c.shop;
  const list = visibleProducts(ctx.products);
  const available = list.filter((p) => p.status === 'available').length;
  const themes = [...new Set(list.map((p) => p.theme).filter(Boolean))].sort();
  return `
<section class="section shop">
  <div class="wrap">
    <div class="section__head">
      <h1>${esc(s.title)}</h1>
      <p class="lead">${esc(s.intro)}</p>
      ${assurances(ctx)}
    </div>
    ${
      list.length
        ? `<div class="shop-tools" data-shop-tools hidden>
      <div class="chips" role="group" aria-label="${esc(s.filterLabel)}">
        <button type="button" class="chip is-active" data-filter="" aria-pressed="true">${esc(s.filterAll)}</button>
        ${join(themes, (t) => `<button type="button" class="chip" data-filter="${esc(t)}" aria-pressed="false">${esc(t)}</button>`)}
      </div>
      <label class="sort">${esc(s.sortLabel)}
        <select data-sort>
          <option value="">${esc(s.sort.default)}</option>
          <option value="asc">${esc(s.sort.asc)}</option>
          <option value="desc">${esc(s.sort.desc)}</option>
        </select>
      </label>
    </div>
    <p class="shop-count" data-shop-count data-template="${esc(s.count)}" aria-live="polite">${esc(s.count.replace('{n}', available))}</p>
    ${grid(ctx, list, 'data-shop-grid')}`
        : `<p>${esc(s.empty)}</p>`
    }
    <div class="shop-info">
      ${join(s.info, (b) => `<div><h2>${esc(b.title)}</h2><p>${esc(fillCost(ctx, b.text))}</p></div>`)}
    </div>
    ${buyerFaq(ctx)}
  </div>
</section>`;
};

/** The buy buttons for an available product. */
const actions = (ctx, p) => {
  const s = ctx.c.shop;
  const wa = (cls, extra = '') =>
    `<a class="btn ${cls}" href="${orderHref(ctx, p)}" target="_blank" rel="noopener noreferrer" data-goatcounter-click="order-whatsapp-${esc(p.slug)}" ${extra}>${icon.chat}<span>${esc(s.orderButton)}</span></a>`;
  if (p.checkout)
    return `<a class="btn btn--go btn--large" href="${esc(p.checkout)}" rel="noopener" data-goatcounter-click="checkout-${esc(p.slug)}" data-buy>${icon.cart}<span>${esc(s.checkoutButton)}</span></a>
      <p class="muted product__how">${esc(s.checkoutHow)}</p>
      <p class="product__alt">${esc(s.questions)} ${wa('btn--ghost btn--small')}</p>`;
  if (p.vinted)
    return `<a class="btn btn--go btn--large" href="${esc(p.vinted)}" target="_blank" rel="noopener noreferrer" data-goatcounter-click="vinted-${esc(p.slug)}" data-buy>${icon.cart}<span>${esc(s.vintedButton)}</span></a>
      <p class="muted product__how">${esc(s.vintedHow)}</p>
      <p class="product__alt">${esc(s.orAlt)} ${wa('btn--ghost btn--small')}</p>`;
  return `${wa('btn--go btn--large', 'data-buy')}
      <p class="muted product__how">${esc(s.orderHow)}</p>`;
};

/** One product page. */
export const productSection = (ctx) => {
  const s = ctx.c.shop;
  const p = ctx.product;
  const photos = p.photos || [];
  const note = p.note ? p.note[ctx.lang] || p.note.nl : '';
  const related = visibleProducts(ctx.products)
    .filter((o) => o.slug !== p.slug && o.status === 'available')
    .sort((a, b) => (b.theme === p.theme) - (a.theme === p.theme) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 4);
  const action = p.status === 'available' ? actions(ctx, p) : `<p class="product__unavailable">${esc(s.unavailable[p.status])}</p>`;
  return `
<section class="section product">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.shopHref}">${esc(s.navLabel)}</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(pname(p, ctx.lang))}</span></nav>
    <div class="product__grid">
      <div class="product__media" data-gallery>
        ${photos.length ? `<a href="${photoSrc(ctx, p, photos[0])}" target="_blank" rel="noopener" data-gallery-main>${picture(ctx, p, 'product__img', true)}</a>` : picture(ctx, p, 'product__img', true)}${badge(ctx, p)}
        ${
          photos.length > 1
            ? `<div class="product__thumbs">${join(
                photos,
                (f, i) =>
                  `<button type="button" class="thumb${i ? '' : ' is-active'}" data-src="${photoSrc(ctx, p, f)}" aria-label="${esc(s.photoLabel.replace('{n}', i + 1))}"><img src="${photoSrc(ctx, p, f)}" alt="" loading="lazy" decoding="async"></button>`
              )}</div>`
            : ''
        }
      </div>
      <div class="product__info">
        <h1 class="product__title">${esc(fullName(p, ctx.lang))}</h1>
        <p class="product__price">${euro(p.price, ctx.lang)}</p>
        <p class="product__ship">${esc(fillCost(ctx, s.shipLine))}</p>
        <ul class="checks product__facts">
          ${join(facts(ctx, p), ([ok, t]) => `<li class="${ok ? '' : 'is-no'}">${ok ? icon.check : icon.cross}<span>${esc(t)}</span></li>`)}
        </ul>
        ${note ? `<p>${esc(note)}</p>` : ''}
        <p>${esc(s.checked)}</p>
        <div class="product__action" id="buy">${action}</div>
        <div class="product__terms">
          ${join(s.info, (b) => `<p><strong>${esc(b.title)}.</strong> ${esc(fillCost(ctx, b.text))}</p>`)}
        </div>
      </div>
    </div>
    ${
      related.length
        ? `<div class="related">
      <div class="shop-head"><h2>${esc(s.relatedTitle)}</h2><a class="link" href="${ctx.shopHref}">${esc(s.teaserLink)}</a></div>
      ${grid(ctx, related)}
    </div>`
        : ''
    }
  </div>
</section>
${
  p.status === 'available'
    ? `<div class="buybar" data-buybar hidden><div class="buybar__inner"><div class="buybar__text"><strong>${euro(p.price, ctx.lang)}</strong><span>${esc(pname(p, ctx.lang))}</span></div><a class="btn btn--go btn--small" href="#buy">${esc(s.buybarButton)}</a></div></div>`
    : ''
}`;
};

/** schema.org data for a product page: Product with Offer, plus breadcrumbs. */
export const productJsonLd = (ctx, p) => {
  const availability = { available: 'InStock', reserved: 'LimitedAvailability', sold: 'SoldOut' }[p.status];
  const url = ctx.config.siteUrl + ctx.path;
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: fullName(p, ctx.lang),
    sku: p.slug,
    mpn: p.set || undefined,
    brand: { '@type': 'Brand', name: 'LEGO' },
    image: (p.photos || []).map((f) => photoUrl(ctx, p, f)),
    description: `${fullName(p, ctx.lang)}. ${facts(ctx, p).map(([, t]) => t).join('. ')}.`,
    itemCondition: 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'EUR',
      price: p.price,
      availability: `https://schema.org/${availability}`,
      itemCondition: 'https://schema.org/UsedCondition',
      seller: { '@type': 'Organization', name: ctx.config.brand, url: ctx.config.siteUrl },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: ctx.config.shippingCost, currency: 'EUR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NL' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'NL',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnShippingFees',
      },
    },
  };
  if (!product.image.length) delete product.image;
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: ctx.config.brand, item: ctx.config.siteUrl + ctx.langRoot },
      { '@type': 'ListItem', position: 2, name: ctx.c.shop.navLabel, item: ctx.config.siteUrl + ctx.langRoot + 'shop/' },
      { '@type': 'ListItem', position: 3, name: pname(p, ctx.lang), item: url },
    ],
  };
  return [product, crumbs];
};

/** schema.org data for the shop page: the list of products + buyer FAQ. */
export const shopJsonLd = (ctx) => [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: ctx.c.shop.title,
    itemListElement: visibleProducts(ctx.products).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: ctx.config.siteUrl + productPath(ctx, p),
      name: fullName(p, ctx.lang),
    })),
  },
  faqJsonLd(ctx, ctx.c.shop.faq),
];
