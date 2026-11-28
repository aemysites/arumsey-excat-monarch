import { createOptimizedPicture } from '../../scripts/aem.js';

function isImageOnly(cell) {
  if (!cell.querySelector('picture, img')) return false;
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    li.className = `cards-promo-card cards-promo-card-${i + 1}`;
    [...row.children].forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
      if (isImageOnly(cell)) {
        cell.className = 'cards-promo-card-icon';
      } else {
        cell.className = 'cards-promo-card-body';
        // a leading paragraph holding only an icon picture
        const first = cell.firstElementChild;
        if (first && first.tagName === 'P' && isImageOnly(first)) first.classList.add('cards-promo-card-icon');
        cell.querySelectorAll(':scope > p').forEach((p) => {
          const a = p.querySelector('a');
          if (a && p.textContent.trim() === a.textContent.trim()) p.classList.add('cards-promo-card-cta');
        });
      }
      li.append(cell);
    });
    if (li.children.length) ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
  block.replaceChildren(ul);
}
