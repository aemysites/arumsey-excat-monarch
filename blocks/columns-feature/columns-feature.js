import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(block) {
  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '900' }]));
  });
}

function isImageOnly(cell) {
  const pics = cell.querySelectorAll('picture, img');
  if (!pics.length) return false;
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-feature-row');
    const cells = [...row.children];
    block.classList.add(`columns-feature-${cells.length}-cols`);
    cells.forEach((cell, i) => {
      if (isImageOnly(cell)) {
        cell.classList.add('columns-feature-image');
        if (i === 0) row.classList.add('columns-feature-image-first');
        else row.classList.add('columns-feature-image-last');
      } else {
        cell.classList.add('columns-feature-content');
        // a short paragraph authored before the heading is an eyebrow label
        const first = cell.firstElementChild;
        if (first && first.tagName === 'P' && /^H[1-6]$/.test(first.nextElementSibling?.tagName || '')) {
          first.classList.add('columns-feature-eyebrow');
        }
        // single-link paragraphs are CTAs
        cell.querySelectorAll(':scope > p').forEach((p) => {
          const a = p.querySelector('a');
          if (a && p.children.length === 1 && p.textContent.trim() === a.textContent.trim()) {
            p.classList.add('columns-feature-cta');
            // render as the global primary pill so section styles (e.g. brand-blue) recolor it
            a.classList.add('button', 'primary');
          }
        });
      }
    });
  });
  optimizeImages(block);
}
