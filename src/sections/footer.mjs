import { esc, waAttrs, telHref, icon, logoMark, socialLinks } from '../lib.mjs';

export default (ctx) => {
  const f = ctx.c.footer;
  const { config } = ctx;
  // Optional lines: only shown once filled in src/config.json
  const kvk = config.kvk ? `<p>${esc(f.kvkLabel)} ${esc(config.kvk)}</p>` : '';
  const email = config.email ? `<p>${esc(f.emailLabel)}: <a href="mailto:${esc(config.email)}">${esc(config.email)}</a></p>` : '';
  const address = config.address ? `<p>${esc(config.address)}</p>` : '';
  return `
<footer class="footer">
  <div class="wrap footer__inner">
    <div>
      <a class="logo" href="${ctx.homeHref}" aria-label="${esc(ctx.config.brand)}">${logoMark}<span class="logo__word">stackback</span></a>
      <p>${esc(f.tagline)}</p>
      <p>${esc(f.contact)}: <a href="${telHref(ctx)}">${esc(config.phoneDisplay)}</a></p>
      ${email}
      ${address}
      ${kvk}
      ${socialLinks(ctx, 'socials--footer')}
      <p><a class="lang" href="${ctx.otherLangHref}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}">${esc(ctx.c.meta.switchLabel)}</a></p>
    </div>
    <nav class="footer__links" aria-label="${esc(f.linksTitle)}">
      <p><a href="${ctx.shopHref}">${esc(f.shopLink)}</a></p>
      <p class="footer__label">${esc(f.citiesTitle)}</p>
      ${ctx.c.cityPages.items.map((cp) => `<p><a href="${ctx.cityHref(cp.slug)}">${esc(cp.title)}</a></p>`).join('')}
    </nav>
    <div class="footer__legal">
      <p>${esc(f.trademark)}</p>
      <p>${esc(f.privacy)} <a href="${ctx.privacyHref}">${esc(f.privacyLink)}</a></p>
      <p>&copy; ${new Date().getFullYear()} ${esc(ctx.config.brand)}</p>
    </div>
  </div>
</footer>

<div class="sticky" id="sticky" hidden>
  <a class="btn btn--go btn--block" ${waAttrs(ctx)}>${icon.chat}<span>${esc(ctx.c.sticky.button)}</span></a>
</div>`;
};
