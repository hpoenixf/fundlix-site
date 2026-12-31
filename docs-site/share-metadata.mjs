// Pure metadata for the public website surfaces. Keep share previews and WebPage
// identity tied to the actual localized page title, description, and canonical.
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function shareMetadata({siteBase, canonicalUrl, title, description, language, calculator = false, guide = false,
  mascotAlt = language === 'zh-CN' ? 'Fundlix 吉祥物小翎' : 'Xiaoling, the Fundlix mascot'}) {
  const image = siteBase + 'assets/xiaoling.png';
  const property = (p, value) => '<meta property="' + p + '" content="' + esc(value) + '">';
  const named = (p, value) => '<meta name="' + p + '" content="' + esc(value) + '">';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: canonicalUrl,
    name: title,
    description,
    inLanguage: language,
    isPartOf: { '@type': 'WebSite', url: siteBase, name: 'Fundlix' }
  };
  if (guide) schema.mainEntity = {
    '@type': 'Article', headline: title.replace(/ \| Fundlix$/, ''), url: canonicalUrl, description,
    inLanguage: language, author: { '@type': 'Organization', name: 'Fundlix', url: siteBase }
  };
  if (calculator) schema.mainEntity = {
    '@type': 'WebApplication', name: title, url: canonicalUrl, inLanguage: language,
    applicationCategory: 'FinanceApplication', operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' }
  };
  return [
    property('og:type', guide ? 'article' : 'website'),
    property('og:site_name', 'Fundlix'),
    property('og:title', title),
    property('og:description', description),
    property('og:url', canonicalUrl),
    property('og:locale', language === 'zh-CN' ? 'zh_CN' : 'en_US'),
    property('og:locale:alternate', language === 'zh-CN' ? 'en_US' : 'zh_CN'),
    property('og:image', image),
    property('og:image:width', 1254),
    property('og:image:height', 1254),
    property('og:image:type', 'image/png'),
    property('og:image:alt', mascotAlt),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', title),
    named('twitter:description', description),
    named('twitter:image', image),
    named('twitter:image:alt', mascotAlt),
    '<script type="application/ld+json">' +
      JSON.stringify(schema).replace(/</g, '\\u003c') +
      '</script>'
  ];
}
