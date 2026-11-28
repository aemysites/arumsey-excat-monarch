/* eslint-disable */
/* global WebImporter */
/**
 * cards-promo parser.
 * Block structure (blocks/cards-promo/cards-promo.js):
 *   One row per card: [icon picture (image only) | heading, paragraph, CTA link]
 * The SVG icon URL is read from the --call-to-action-icon CSS variable.
 */
function cssVarUrl(el, name) {
  if (!el) return null;
  const style = el.getAttribute('style') || '';
  const re = new RegExp(`${name}\\s*:\\s*url\\((?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\\)`, 'i');
  const m = style.match(re);
  return m ? m[1].trim() : null;
}

export default function parse(element, { document }) {
  const cards = [...element.querySelectorAll('.call-to-action')];
  const cells = [];

  cards.forEach((card) => {
    // Icon
    let icon = '';
    const iconUrl = cssVarUrl(card.querySelector('[style*="--call-to-action-icon"]'), '--call-to-action-icon');
    if (iconUrl) {
      const img = document.createElement('img');
      // The importer's convertIcons rule turns any src ending in ".svg" into a :name:
      // shortcode; a query suffix keeps the SVG as a real image.
      img.src = /\.svg$/i.test(iconUrl) ? `${iconUrl}?v=1` : iconUrl;
      const title = card.querySelector('h1, h2, h3, h4, h5, h6');
      // Non-empty alt keeps the SVG as an image (empty-alt SVGs become :icon: shortcodes).
      img.alt = title ? `${title.textContent.trim()} icon` : 'icon';
      icon = img;
    } else {
      const pic = card.querySelector('picture, img');
      if (pic) icon = pic;
    }

    // Body
    const body = [];
    const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) body.push(heading);
    card.querySelectorAll(':scope > p').forEach((p) => {
      if (p.textContent.trim()) body.push(p);
    });
    card.querySelectorAll('a[href]').forEach((a) => {
      if (body.some((b) => b.contains(a))) return;
      if (!a.textContent.trim()) return;
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = a.href;
      link.textContent = a.textContent.trim();
      p.append(link);
      body.push(p);
    });

    cells.push([icon, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo', cells });
  element.replaceWith(block);
}
