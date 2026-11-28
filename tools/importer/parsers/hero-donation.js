/* eslint-disable */
/* global WebImporter */
/**
 * hero-donation parser.
 * Block structure (blocks/hero-donation/hero-donation.js):
 *   Row 1: background picture (image only)
 *   Row 2: heading, intro text, CTA links, donation form config link
 *          (paragraph whose link text equals its href).
 * The rendered Fundraise Up iframe is never output; it becomes
 *   https://cdn.fundraiseup.com/widget/AGBPCSCJ#<formId>
 */
export default function parse(element, { document }) {
  const ACCOUNT_KEY = 'AGBPCSCJ';
  const DEFAULT_FORM_ID = 'XEBAXCBA';

  // Background image: prefer the desktop picture, fall back to any picture/img.
  const media = element.querySelector(':scope > .ratio') || element;
  let bg = null;
  const desktopImg = media.querySelector('img.d-lg-block');
  if (desktopImg) bg = desktopImg.closest('picture') || desktopImg;
  if (!bg) bg = media.querySelector('picture') || media.querySelector('img');
  if (bg && bg.closest('.hero-content')) bg = null;

  // Content
  const contentRoot = element.querySelector('.hero-content') || element;
  const content = [];

  const heading = contentRoot.querySelector('h1, h2, h3');
  if (heading) content.push(heading);

  contentRoot.querySelectorAll(':scope > p, :scope > ul, :scope > ol, :scope > h4, :scope > h5, :scope > h6').forEach((el) => {
    if (el.textContent.trim() || el.querySelector('img')) content.push(el);
  });

  // Buttons / CTA links not already inside collected paragraphs.
  contentRoot.querySelectorAll('a.btn, .btn-wrapper a, .buttons a, .cta a').forEach((a) => {
    if (a.closest('.donation-form')) return;
    if (content.some((c) => c.contains(a))) return;
    if (!a.textContent.trim()) return;
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = a.href;
    link.textContent = a.textContent.trim();
    p.append(link);
    content.push(p);
  });

  // Donation form -> config link paragraph.
  const iframe = element.querySelector('iframe.fun-element-donationForm');
  const formContainer = element.querySelector('.donation-form');
  if (iframe || formContainer) {
    const formId = (iframe && iframe.id && iframe.id.trim()) || DEFAULT_FORM_ID;
    const url = `https://cdn.fundraiseup.com/widget/${ACCOUNT_KEY}#${formId}`;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = url;
    p.append(a);
    content.push(p);
  }

  const cells = [];
  if (bg) cells.push([bg]);
  cells.push([content]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-donation', cells });
  element.replaceWith(block);
}
