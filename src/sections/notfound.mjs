import { esc } from '../lib.mjs';

// 404 page (GitHub Pages serves /404.html for every unknown URL).
export default (ctx) => {
  const n = ctx.c.notFound;
  return `
<section class="section legal">
  <div class="wrap legal__inner">
    <h1>${esc(n.title)}</h1>
    <p class="lead">${esc(n.text)}</p>
    <p><a class="btn btn--go btn--large" href="${ctx.shopHref}"><span>${esc(n.shop)}</span></a></p>
    <p><a class="link" href="${ctx.homeHref}">${esc(n.home)}</a></p>
  </div>
</section>`;
};
