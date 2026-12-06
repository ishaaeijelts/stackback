// Checks products.json and the content files before building, so a typo never breaks the live site.
// The build stops with a clear message if something is wrong.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const STATUSES = ['available', 'reserved', 'sold', 'hidden'];
const CONDITIONS = ['new', 'veryGood', 'good', 'fair'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PHOTO = /^[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif)$/i;
const URL_OK = /^https:\/\/[^\s"'<>]+$/;

export const validateProducts = (products, root) => {
  const errors = [];
  const seen = new Set();
  products.forEach((p, i) => {
    const where = `products.json item ${i + 1} (${p.slug || 'no slug'})`;
    if (!SLUG.test(p.slug || '')) errors.push(`${where}: slug may only contain a-z, 0-9 and dashes`);
    if (seen.has(p.slug)) errors.push(`${where}: slug is used twice`);
    seen.add(p.slug);
    if (!p.name) errors.push(`${where}: name is missing`);
    if (typeof p.price !== 'number' || !(p.price > 0) || p.price > 100000) errors.push(`${where}: price must be a number above 0`);
    if (!STATUSES.includes(p.status)) errors.push(`${where}: status must be one of ${STATUSES.join(', ')}`);
    if (!CONDITIONS.includes(p.condition)) errors.push(`${where}: condition must be one of ${CONDITIONS.join(', ')}`);
    for (const k of ['complete', 'built', 'manual', 'box']) if (typeof p[k] !== 'boolean') errors.push(`${where}: ${k} must be true or false`);
    for (const k of ['vinted', 'checkout']) if (p[k] && !URL_OK.test(p[k])) errors.push(`${where}: ${k} must be a full https:// link`);
    (p.photos || []).forEach((f) => {
      if (!PHOTO.test(f)) errors.push(`${where}: photo "${f}" must be a plain file name like 1.jpg`);
      else if (!existsSync(join(root, 'public/assets/products', p.slug, f))) errors.push(`${where}: photo public/assets/products/${p.slug}/${f} does not exist`);
    });
  });
  return errors;
};

export const validateContent = (contents) => {
  const errors = [];
  const keys = (o, pre = '') =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, pre + k + '.') : [pre + k]));
  const [a, b] = Object.entries(contents);
  const ka = new Set(keys(a[1]));
  const kb = new Set(keys(b[1]));
  for (const k of ka) if (!kb.has(k)) errors.push(`${b[0]}.json is missing "${k}" (exists in ${a[0]}.json)`);
  for (const k of kb) if (!ka.has(k)) errors.push(`${a[0]}.json is missing "${k}" (exists in ${b[0]}.json)`);
  return errors;
};
