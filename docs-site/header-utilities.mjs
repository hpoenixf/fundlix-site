import { starButton } from './product-updates.mjs';

// Two available locales: a single ordinary link preserves browser and no-JS navigation.
export function headerUtilities(lang, peerHref, repository) {
  const zh = lang === 'zh';
  const target = zh ? 'en' : 'zh-CN';
  const name = zh ? 'English' : '简体中文';
  const label = zh ? 'Switch to English' : '切换至简体中文';
  const href = peerHref.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const globe = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
  return '<div class="utilities header-tools"><a class="locale-switch" href="' + href + '" lang="' + target + '" hreflang="' + target + '" aria-label="' + label + '">' + globe + '<span>' + name + '</span></a>' + starButton(lang, repository) + '</div>';
}
