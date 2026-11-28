import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

function isImageOnly(cell) {
  if (!cell.querySelector('picture, img')) return false;
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

/** Returns a fragment path when the cell holds only a link to /fragments/... */
function getFragmentPath(cell) {
  const links = cell.querySelectorAll('a[href]');
  if (links.length !== 1) return null;
  if (cell.textContent.trim() !== links[0].textContent.trim()) return null;
  const url = new URL(links[0].getAttribute('href'), window.location.href);
  if (url.origin !== window.location.origin || !url.pathname.includes('/fragments/')) return null;
  return url.pathname.replace(/\.plain\.html$|\.html$/, '');
}

function decoratePanelCell(cell) {
  if (isImageOnly(cell)) {
    cell.className = 'tabs-services-panel-image';
    return;
  }
  cell.className = 'tabs-services-panel-content';
  cell.querySelectorAll(':scope > p').forEach((p) => {
    const a = p.querySelector('a');
    if (a && p.textContent.trim() === a.textContent.trim()) p.classList.add('tabs-services-cta');
  });
}

export default async function decorate(block) {
  const tablist = document.createElement('div');
  tablist.className = 'tabs-services-list';
  tablist.setAttribute('role', 'tablist');

  const rows = [...block.children].filter((row) => row.firstElementChild
    && row.firstElementChild.textContent.trim());
  const usedIds = new Set();
  const fragmentLoads = [];

  rows.forEach((row, i) => {
    const label = row.firstElementChild;
    let id = toClassName(label.textContent) || `tab-${i + 1}`;
    while (usedIds.has(id)) id = `${id}-${i + 1}`;
    usedIds.add(id);

    const button = document.createElement('button');
    button.className = 'tabs-services-tab';
    button.id = `tab-${id}`;
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', `tabpanel-${id}`);
    button.setAttribute('aria-selected', i === 0);
    button.textContent = label.textContent.trim();
    // order index lets CSS interleave tabs and panels as an accordion on mobile
    button.style.setProperty('--tab-index', i);
    tablist.append(button);
    label.remove();

    const panel = row;
    panel.className = 'tabs-services-panel';
    panel.id = `tabpanel-${id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', i !== 0);
    panel.style.setProperty('--tab-index', i);

    [...panel.children].forEach((cell) => {
      const fragmentPath = getFragmentPath(cell);
      if (fragmentPath) {
        cell.className = 'tabs-services-panel-fragment';
        fragmentLoads.push(loadFragment(fragmentPath).then((fragment) => {
          if (fragment) cell.replaceChildren(...fragment.childNodes);
        }));
      } else if (!cell.textContent.trim() && !cell.querySelector('picture, img')) {
        cell.remove();
      } else {
        decoratePanelCell(cell);
      }
    });

    button.addEventListener('click', () => {
      block.querySelectorAll('.tabs-services-panel').forEach((p) => p.setAttribute('aria-hidden', true));
      tablist.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', false));
      panel.setAttribute('aria-hidden', false);
      button.setAttribute('aria-selected', true);
    });
  });

  // drop rows that had no tab label
  [...block.children].forEach((row) => { if (!rows.includes(row)) row.remove(); });

  tablist.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const buttons = [...tablist.querySelectorAll('button')];
    const idx = buttons.indexOf(document.activeElement);
    if (idx < 0) return;
    const next = buttons[(idx + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.click();
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '900' }]));
  });

  block.prepend(tablist);
  await Promise.all(fragmentLoads);
}
