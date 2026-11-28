/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for ottawamission.com.
 *
 * beforeTransform: only catalog-driven removals (captured with site chrome in place):
 *   1. payload.template.pageCleanup[<current page>] selectors, in order; each removes
 *      its element only when it matches exactly one element.
 *   2. catalog-template.json cleanup.rules[] outside <main>, only on the pages that list them.
 * afterTransform: chrome, hidden sections, vendor widget output, scripts/styles, tracking attrs.
 */

// From migration-work/catalog-template.json cleanup.rules[] + pages{} (rule -> pages using it).
const CATALOG_RULES = [
  {
    rule: 'body [class*="modal"]:not(nav *)',
    pages: ['https://ottawamission.com/'],
  },
];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    let path = u.pathname.replace(/\/+$/, '');
    if (!path) path = '';
    return `${u.hostname.replace(/^www\./, '')}${path}${u.search}`;
  } catch (e) {
    return String(url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/+(\?|$)/, '$1');
  }
}

function getPageUrl(document, payload) {
  const candidates = [
    payload && payload.params && payload.params.originalURL,
    payload && payload.url,
    document && document.documentURI,
    document && document.URL,
  ];
  const found = candidates.find((c) => c && /^https?:\/\//.test(c) && !/localhost|127\.0\.0\.1/.test(c));
  return found || '';
}

function findForPage(map, pageUrl) {
  if (!map || !pageUrl) return null;
  const key = normalizeUrl(pageUrl);
  const match = Object.keys(map).find((k) => normalizeUrl(k) === key);
  return match ? map[match] : null;
}

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

function removeAll(root, selectors) {
  selectors.forEach((sel) => safeQueryAll(root, sel).forEach((el) => el.remove()));
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    const pageUrl = getPageUrl(document, payload);

    // 1. Replay pageCleanup for the current page: remove only unique matches.
    const pageSelectors = findForPage(template.pageCleanup, pageUrl) || [];
    pageSelectors.forEach((sel) => {
      const matches = safeQueryAll(document, sel);
      if (matches.length === 1) matches[0].remove();
    });

    // 2. Catalog cleanup rules, outside <main>, only on the pages that list them.
    const key = normalizeUrl(pageUrl);
    CATALOG_RULES.forEach(({ rule, pages }) => {
      if (!pages.some((p) => normalizeUrl(p) === key)) return;
      safeQueryAll(document, rule).forEach((el) => {
        if (!el.isConnected) return;
        if (el.closest('main') || el.querySelector('main')) return;
        el.remove();
      });
    });
  }

  if (hookName === 'afterTransform') {
    // Sections hidden on every device (leftover WordPress blocks).
    removeAll(element, ['.section.wp-block-hidden-desktop.wp-block-hidden-mobile.wp-block-hidden-tablet']);

    // Fundraise Up rendered widget output outside the mapped hero block.
    const funSelectors = [
      'iframe[class*="fun-"]',
      '[class^="fun-"]',
      '[class*=" fun-"]',
      '[id^="__fun"]',
      'iframe[title="Donation Form"]',
      'iframe[src="about:blank"]',
    ];
    funSelectors.forEach((sel) => {
      safeQueryAll(element, sel).forEach((el) => {
        if (el.closest('.--page-hero-donation, .hero-donation, table')) return;
        el.remove();
      });
    });

    // Non-authorable chrome.
    removeAll(element, [
      'header',
      '#header',
      'footer',
      '#footer-donation',
      'nav',
      '.skip-link',
      '#search-lightbox',
      '.mobile-search-form',
      '[class*="cookie"]',
      '[id*="cookie"]',
      '[id^="a11y-speak"]',
      '.a11y-speak-region',
      '[id^="batBeacon"]',
      'iframe[id^="gform_ajax_frame"]',
      'script',
      'style',
      'noscript',
      'link',
    ]);

    // Default-content buttons (outside block tables): solid -> <strong>, outline -> <em>,
    // so the page's button decoration styles them as primary / secondary buttons.
    safeQueryAll(element, 'a.btn').forEach((a) => {
      if (a.closest('table') || a.closest('strong, em')) return;
      const wrapper = document.createElement(/-outline/.test(a.className) ? 'em' : 'strong');
      a.replaceWith(wrapper);
      wrapper.append(a);
    });

    // Links to pages of this site become site-relative, so they stay on the migrated site.
    // Other locales (?lang=) and file downloads keep their absolute source URL.
    safeQueryAll(element, 'a[href]').forEach((a) => {
      let url;
      try { url = new URL(a.getAttribute('href')); } catch (e) { return; }
      if (!/^(www\.)?ottawamission\.com$/i.test(url.hostname)) return;
      if (url.searchParams.has('lang') || /\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
      a.setAttribute('href', `${url.pathname}${url.search}${url.hash}`);
    });

    // Tracking / framework attributes.
    safeQueryAll(element, '[data-rocket-location-hash], [data-fru-id], [onclick], [data-bs-toggle], [data-bs-target]')
      .forEach((el) => {
        ['data-rocket-location-hash', 'data-fru-id', 'onclick', 'data-bs-toggle', 'data-bs-target']
          .forEach((a) => el.removeAttribute(a));
      });
  }
}
