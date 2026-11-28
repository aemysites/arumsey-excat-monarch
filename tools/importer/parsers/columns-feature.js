/* eslint-disable */
/* global WebImporter */
/**
 * columns-feature parser.
 * Block structure (blocks/columns-feature/columns-feature.js):
 *   One row, two cells: image cell (picture only) and content cell
 *   (heading, paragraphs, CTA link). Cell order sets the desktop layout,
 *   so the source's flex-lg-row-reverse is honoured.
 */
export default function parse(element, { document }) {
  const row = element.querySelector('.row') || element;
  const cols = [...row.querySelectorAll(':scope > [class*="col"]')];

  const cellsRow = [];
  cols.forEach((col) => {
    const hasText = col.textContent.trim().length > 0;
    if (!hasText) {
      const pic = col.querySelector('picture') || col.querySelector('img');
      if (pic) cellsRow.push(pic);
      return;
    }
    const content = [];
    col.querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > p, :scope > ul, :scope > ol, :scope > blockquote').forEach((el) => {
      if (el.textContent.trim() || el.querySelector('img, picture')) content.push(el);
    });
    cellsRow.push(content.length ? content : col);
  });

  // flex-lg-row-reverse: second DOM column is shown first on desktop.
  if (row.classList && row.classList.contains('flex-lg-row-reverse')) cellsRow.reverse();

  const cells = cellsRow.length ? [cellsRow] : [[element.textContent.trim()]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-feature', cells });
  element.replaceWith(block);
}
