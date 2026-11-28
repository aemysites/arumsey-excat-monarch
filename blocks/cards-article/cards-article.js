import { createOptimizedPicture } from '../../scripts/aem.js';

function isImageOnly(el) {
  if (!el.querySelector('picture, img')) return false;
  const clone = el.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-article-card';
    [...row.children].forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
      if (isImageOnly(cell)) {
        cell.className = 'cards-article-card-image';
      } else {
        cell.className = 'cards-article-card-body';
        const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
        // a short paragraph before the heading is the category tag
        const prev = heading && heading.previousElementSibling;
        const tag = prev && prev.tagName === 'P' ? prev : null;
        if (tag) tag.classList.add('cards-article-card-tag');
        cell.querySelectorAll(':scope > p').forEach((p) => {
          const a = p.querySelector('a');
          if (p !== tag && a && p.textContent.trim() === a.textContent.trim()) {
            p.classList.add('cards-article-card-cta');
          }
        });
      }
      li.append(cell);
    });
    if (li.children.length) ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
  block.replaceChildren(ul);
}
