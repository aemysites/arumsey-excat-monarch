/* eslint-disable */
/* global WebImporter */
/**
 * cards-article parser.
 * Block structure (blocks/cards-article/cards-article.js):
 *   One row per article: [image (picture only) | category tag paragraph, heading, Read More link paragraph]
 */
export default function parse(element, { document }) {
  const posts = [...element.querySelectorAll('.post')];
  const cells = [];

  posts.forEach((post) => {
    const pic = post.querySelector('.ratio picture') || post.querySelector('picture') || post.querySelector('img');

    const body = [];
    const content = post.querySelector('.post-content') || post;
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');

    // Category tag (rendered above the title via flex-column-reverse) goes before the heading.
    const tagEl = content.querySelector('span.color-blue, .post-category, .category');
    if (tagEl && tagEl.textContent.trim() && !(heading && heading.contains(tagEl))) {
      const p = document.createElement('p');
      p.textContent = tagEl.textContent.trim();
      body.push(p);
    }
    if (heading) body.push(heading);

    const linkP = [...content.querySelectorAll('p')].find((p) => p.querySelector('a[href]'));
    let a = linkP ? linkP.querySelector('a[href]') : content.querySelector('a[href]');
    if (a) {
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = a.href;
      link.textContent = a.textContent.trim() || 'Read More';
      p.append(link);
      body.push(p);
    }

    cells.push([pic || '', body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article', cells });
  element.replaceWith(block);
}
