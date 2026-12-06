// Builds /llms.txt: a short, factual summary for AI assistants and answer engines (format: llmstxt.org).
// Everything here comes from config.json, the content files and products.json, so it never goes out of date.
export const llmsTxt = ({ config, c, en, products, fullName, euro, visibleProducts }) => {
  const url = config.siteUrl;
  const available = visibleProducts(products).filter((p) => p.status === 'available');
  const l = c.llms;
  return `# ${config.brand}

> ${l.summary}

${l.facts.map((f) => `- ${f}`).join('\n')}

## ${l.sellTitle}

- [${c.meta.title}](${url}/): ${c.meta.description}
${c.cityPages.items.map((cp) => `- [${cp.title}](${url}/${cp.slug}/): ${cp.metaDescription}`).join('\n')}

## ${l.buyTitle}

- [${c.shop.metaTitle}](${url}/shop/): ${c.shop.metaDescription}
${available.map((p) => `- [${fullName(p, 'nl')}](${url}/shop/${p.slug}/): ${euro(p.price, 'nl')}`).join('\n')}

## ${l.contactTitle}

- WhatsApp / telefoon: ${config.phoneDisplay} (https://wa.me/${config.whatsappNumber})
- E-mail: ${config.email}
${config.instagram ? `- Instagram: https://www.instagram.com/${config.instagram}/\n` : ''}${config.tiktok ? `- TikTok: https://www.tiktok.com/@${config.tiktok}\n` : ''}
## Optional

- [English version](${url}/en/): ${en.meta.description}
- [Privacyverklaring](${url}/privacy/)
`;
};
