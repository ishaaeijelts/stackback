import { esc, join, waAttrs, altContact, icon } from '../lib.mjs';

// Landing page per pickup city: intro, how pickup works there, local FAQ.
// Text: "cityPages" in content/<lang>.json, one item per city (slug = folder name).
export default (ctx) => {
  const t = ctx.city;
  return `
<section class="hero city">
  <div class="wrap">
    <p class="city__kicker">${esc(ctx.c.cityPages.kicker)}</p>
    <h1 class="city__title">${esc(t.title)}</h1>
    <div class="hero__side">
      <div class="city__intro">${join(t.intro, (p) => `<p class="hero__intro">${esc(p)}</p>`)}</div>
      <div class="hero__actions">
        <a class="btn btn--go btn--large" id="hero-cta" ${waAttrs(ctx)}>${icon.chat}<span>${esc(ctx.c.hero.cta)}</span></a>
        <p class="hero__call">${altContact(ctx, ctx.c.hero.call)}</p>
      </div>
      <ul class="facts">
        ${join(t.facts, (f) => `<li>${icon.check}<span>${esc(f)}</span></li>`)}
      </ul>
    </div>
  </div>
</section>
<section class="section section--fog">
  <div class="wrap duo">
    <div class="panel">
      <h2>${esc(t.pickupTitle)}</h2>
      ${join(t.pickup, (p) => `<p>${esc(p)}</p>`)}
    </div>
    <div class="faq city__faq">
      <h2>${esc(ctx.c.cityPages.faqTitle)}</h2>
      <div class="faq__list">
        ${join(t.faq, (it) => `<details class="qa"><summary>${esc(it.q)}</summary><p>${esc(it.a)}</p></details>`)}
      </div>
    </div>
  </div>
</section>`;
};
