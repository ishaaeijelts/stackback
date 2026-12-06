# Stackback site: map for AI assistants

Static site: homepage (selling LEGO to us), webshop (`/shop/` + one page per product at `/shop/<slug>/`), city landing pages (`/lego-verkopen-<city>/`), privacy page and `/404.html`. NL at `/`, EN under `/en/`. Also generates `sitemap.xml`, `robots.txt` and `llms.txt`. No dependencies. Build with `node build.mjs`, output in `dist/` (never edit `dist/`).

## Where to change what (read only the file you need)
| Want to change | File |
|---|---|
| Any visible text (NL / EN) | `src/content/nl.json`, `src/content/en.json` (same keys in both; change both) |
| Phone/WhatsApp number, email, Instagram/TikTok handles, address, KvK, GoatCounter code, domain | `src/config.json` (empty fields are hidden on the site) |
| Colours, fonts, spacing | `:root` tokens at the top of `public/assets/css/site.css` |
| Layout/markup of one section | `src/sections/<section>.mjs` (header, hero, steps, buy, pricing, photos, faq, cta, privacy, footer) |
| Privacy statement text | `privacyPage` in both content JSON files |
| Section order, `<head>`, SEO meta, visit counter | `src/page.mjs` |
| Which pages exist, URLs | `PAGES` in `build.mjs` |
| Shared helpers, icons, logo mark | `src/lib.mjs` |
| Flyer ref code, sticky button, header border | `public/assets/js/site.js` |
| Logo files | `public/assets/brand/` |
| Shop stock: add/remove a product, price, sold/reserved | `src/products.json` (`status`: available, reserved, sold, hidden) |
| Product photos | `public/assets/products/<slug>/` + list file names in `photos` in `src/products.json` (first = main photo) |
| Shop texts (NL / EN) | `shop` block in both content JSON files |
| Shop layout, product page, homepage teaser, schema.org Product data | `src/shop.mjs` |
| Shipping cost, Google Search Console code | `shippingCost`, `googleSiteVerification` in `src/config.json` |
| City landing pages (text + which cities) | `cityPages` in both content JSON files; layout `src/sections/city.mjs` |
| Input checks that stop a broken build | `src/validate.mjs` |
| llms.txt (summary for AI assistants) | `src/llms.mjs` + `llms` block in content |
| Content Security Policy, JSON-LD for the business | `src/page.mjs` |
| Shop filter/sort, photo gallery, buy bar, visit counter | `public/assets/js/site.js` |
| How the team manages the shop / security checklist | `docs/shop-werkwijze.md`, `docs/beveiliging.md` |

## Rules
- All text goes through `esc()`; never put HTML in the JSON content.
- Add a list item (FAQ, step, etc.): add an object to the array in both JSON files; no code change needed.
- CSS is grouped by section with comments; selectors are flat class names (BEM-ish), no IDs for styling.
- Every WhatsApp link uses `waAttrs(ctx)` so `?ref=CODE` from flyers is appended to the message.
- Do not use the LEGO logo, LEGO-style lettering or minifigure drawings (trademarks). "LEGO®" as a word is fine.
- When a set sells on Vinted, set its `status` to `sold` (page stays for SEO, order button disappears).
- Security: no third-party scripts, styles, fonts or inline scripts/styles (the CSP in `src/page.mjs` blocks them). Put JS in `public/assets/js/`. Never commit secrets: the repo is public.
- Deploy: pushing to `main` builds and publishes via `.github/workflows/deploy.yml` (GitHub Pages).
- After changes: `node build.mjs` and check `dist/index.html` and `dist/en/index.html`.
