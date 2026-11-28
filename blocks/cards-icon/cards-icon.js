import { createOptimizedPicture } from '../../scripts/aem.js';

function isImageOnly(el) {
  if (!el.querySelector('picture, img')) return false;
  const clone = el.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

/** Is this picture an icon (SVG) rather than a photo? */
function isIcon(picture) {
  const img = picture.querySelector('img');
  return !!img && /\.svg(\?|$)/i.test(img.getAttribute('src') || '');
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-card';
    const media = document.createElement('div');
    media.className = 'cards-icon-card-image';
    const body = document.createElement('div');
    body.className = 'cards-icon-card-body';

    // Pictures in image-only cells/paragraphs go to the media strip:
    // a photo is the background, an SVG (or the second picture) is the icon overlay.
    const pictures = [];
    [...row.children].forEach((cell) => {
      if (isImageOnly(cell)) {
        pictures.push(...cell.querySelectorAll('picture'));
        return;
      }
      [...cell.children].forEach((el) => {
        if (el.tagName === 'P' && isImageOnly(el)) pictures.push(...el.querySelectorAll('picture'));
        else body.append(el);
      });
    });

    pictures.forEach((pic, i) => {
      const wrap = document.createElement('div');
      const icon = isIcon(pic) || (i > 0 && pictures.length > 1);
      wrap.className = icon ? 'cards-icon-card-icon' : 'cards-icon-card-photo';
      wrap.append(pic);
      media.append(wrap);
    });

    if (media.children.length) li.append(media);
    if (body.children.length) li.append(body);
    if (li.children.length) ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
  block.replaceChildren(ul);
}
