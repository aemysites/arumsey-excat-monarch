/* eslint-disable */
/* global WebImporter */
/**
 * tabs-services parser.
 * Block structure (blocks/tabs-services/tabs-services.js):
 *   One row per tab: [label (plain text) | panel content | panel image (optional)]
 * Buttons are paired with their panels via data-bs-target / aria-controls,
 * falling back to document order.
 */
export default function parse(element, { document }) {
  const buttons = [...element.querySelectorAll('button[data-bs-toggle="collapse"], button.--tab')]
    .filter((b, i, arr) => arr.indexOf(b) === i);
  const panels = [...element.querySelectorAll('.collapse-tab, .collapse')]
    .filter((p) => !p.parentElement.closest('.collapse'));

  const cells = [];
  buttons.forEach((button, i) => {
    const label = button.textContent.replace(/\s+/g, ' ').trim();
    if (!label) return;

    const targetSel = button.getAttribute('data-bs-target') || '';
    const targetId = button.getAttribute('aria-controls') || targetSel.replace(/^#/, '');
    let panel = targetId ? panels.find((p) => p.id === targetId) : null;
    if (!panel) panel = panels[i];

    const content = [];
    let image = '';
    if (panel) {
      const contentRoot = panel.querySelector('.tabs-content') || panel;
      contentRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote').forEach((el) => {
        if (el.parentElement.closest('p, ul, ol, blockquote') && contentRoot.contains(el.parentElement.closest('p, ul, ol, blockquote'))) return;
        if (el.closest('.ratio')) return;
        if (el.textContent.trim()) content.push(el);
      });
      const pic = panel.querySelector('.ratio picture') || panel.querySelector('picture') || panel.querySelector('img');
      if (pic && !(contentRoot !== panel && contentRoot.contains(pic))) image = pic;
    }

    cells.push([label, content.length ? content : '', image]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-services', cells });
  element.replaceWith(block);
}
