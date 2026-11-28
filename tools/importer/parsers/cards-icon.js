/* eslint-disable */
/* global WebImporter */
/**
 * cards-icon parser.
 * Block structure (blocks/cards-icon/cards-icon.js):
 *   One row per card: [background photo + SVG icon (image only) | heading (stat) + description paragraph]
 * The SVG icon URL is read from the --impact-stat-icon CSS variable.
 */
function cssVarUrl(el, name) {
  if (!el) return null;
  const style = el.getAttribute('style') || '';
  const re = new RegExp(`${name}\\s*:\\s*url\\((?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\\)`, 'i');
  const m = style.match(re);
  return m ? m[1].trim() : null;
}

export default function parse(element, { document }) {
  const cards = [...element.querySelectorAll('.impact-stat')];
  const cells = [];

  cards.forEach((card) => {
    // Media cell: photo first, then icon
    const media = [];
    const photo = card.querySelector('.impact-stat-image picture') || card.querySelector('picture');
    if (photo) media.push(photo);
    const iconUrl = cssVarUrl(card.querySelector('[style*="--impact-stat-icon"]'), '--impact-stat-icon');
    if (iconUrl) {
      const img = document.createElement('img');
      // The importer's convertIcons rule turns any src ending in ".svg" into a :name:
      // shortcode; a query suffix keeps the SVG as a real image (block JS still detects .svg?).
      img.src = /\.svg$/i.test(iconUrl) ? `${iconUrl}?v=1` : iconUrl;
      img.alt = 'icon';
      media.push(img);
    }

    // Body cell: heading (stat) + description
    const body = [];
    const stat = card.querySelector('.impact-stat-stat') || card;
    const heading = stat.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const counter = heading.querySelector('.counter');
      if (counter && !counter.textContent.trim() && counter.getAttribute('data-target')) {
        counter.textContent = Number(counter.getAttribute('data-target')).toLocaleString('en-US');
      }
      body.push(heading);
    }
    // Description is loose text after the heading; collect non-heading text.
    const descParts = [];
    [...stat.childNodes].forEach((n) => {
      if (n === heading) return;
      const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (t) descParts.push(t);
    });
    if (descParts.length) {
      const p = document.createElement('p');
      p.textContent = descParts.join(' ');
      body.push(p);
    }

    cells.push([media, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}
