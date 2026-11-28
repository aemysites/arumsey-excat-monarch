/*
 * Footer block.
 * Reads the footer fragment (content/footer.plain.html) and lays out its sections by content:
 *   a list of plain options + a button  -> choice band (amount pills that feed the button's link)
 *   a list of "Field *" labels + button -> sign-up form
 *   a logo + buttons                    -> brand row
 *   image-link lists                    -> bottom bar (social icons, legal links, copyright)
 *   anything else with a heading        -> info column
 * All copy, links and images come from the fragment; this file builds controls and layout only.
 */

async function fetchFooter() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  const base = new URL('./', resp.url).pathname;
  container.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^(https?:|\/|data:)/.test(src)) img.setAttribute('src', `${base}${src}`);
  });
  return container;
}

let uid = 0;
const nextId = (prefix) => {
  uid += 1;
  return `${prefix}-${uid}`;
};

/** <strong><a> / <em><a> become pill buttons. */
function decorateButtons(root) {
  root.querySelectorAll('strong > a, em > a').forEach((a) => {
    a.classList.add('footer-button');
    const wrapper = a.parentElement;
    wrapper.replaceWith(a);
    if (a.parentElement?.tagName === 'P') a.parentElement.classList.add('footer-button-wrapper');
  });
}

const isPlainList = (ul) => ul && [...ul.children].every((li) => !li.querySelector('a, img'));
const isFieldList = (ul) => isPlainList(ul) && [...ul.children].every((li) => /\*\s*$/.test(li.textContent));

function classify(section) {
  const ul = section.querySelector(':scope > ul');
  const button = section.querySelector('strong > a, em > a');
  if (isFieldList(ul) && button) return 'form';
  if (isPlainList(ul) && button) return 'choice';
  if (section.querySelector(':scope > ul a img')) return 'bottom';
  if (!section.querySelector('h1, h2, h3') && section.querySelector('a img')) return 'brand';
  return 'info';
}

/**
 * Choice band: each plain list item becomes a radio pill; a bold item is preselected.
 * The last option becomes "other" with a number field. Submitting follows the button's link
 * with the chosen value as ?amount=.
 */
function buildChoice(section) {
  const ul = section.querySelector(':scope > ul');
  const link = section.querySelector('strong > a, em > a');
  const form = document.createElement('form');
  form.className = 'footer-choice-form';
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.className = 'footer-visually-hidden';
  legend.textContent = section.querySelector('h2')?.textContent || 'Choose an option';
  fieldset.append(legend);
  const name = nextId('footer-choice');
  const items = [...ul.children];
  let otherInput = null;
  items.forEach((li, i) => {
    const label = li.textContent.trim();
    const isOther = i === items.length - 1 && !/\d/.test(label);
    const id = nextId('footer-choice-option');
    const option = document.createElement('div');
    option.className = 'footer-choice-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.id = id;
    input.value = isOther ? 'other' : label.replace(/[^\d.]/g, '');
    if (li.querySelector('strong, b')) input.checked = true;
    const lab = document.createElement('label');
    lab.htmlFor = id;
    lab.textContent = label;
    option.append(input, lab);
    if (isOther) {
      otherInput = document.createElement('input');
      otherInput.type = 'number';
      otherInput.min = '1';
      otherInput.className = 'footer-choice-other';
      otherInput.placeholder = label;
      otherInput.setAttribute('aria-label', label);
      otherInput.hidden = true;
      option.append(otherInput);
    }
    fieldset.append(option);
  });
  fieldset.addEventListener('change', () => {
    if (!otherInput) return;
    const other = fieldset.querySelector('input[value="other"]').checked;
    otherInput.hidden = !other;
    if (other) otherInput.focus();
  });
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'footer-button footer-button-arrow';
  submit.textContent = link.textContent.trim();
  form.append(fieldset, submit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = fieldset.querySelector('input[type="radio"]:checked');
    let amount = checked?.value;
    if (amount === 'other') amount = otherInput?.value;
    const url = new URL(link.getAttribute('href'), window.location.href);
    if (amount) url.searchParams.set('amount', amount);
    window.location.href = url.href;
  });
  ul.remove();
  link.closest('p')?.remove();
  section.append(form);
}

/** Sign-up form: "Label *" items become required fields; the button submits to its link. */
function buildForm(section) {
  const ul = section.querySelector(':scope > ul');
  const link = section.querySelector('strong > a, em > a');
  const form = document.createElement('form');
  form.className = 'footer-form';
  const href = link.getAttribute('href');
  if (!href.startsWith('#')) {
    form.action = href;
    form.method = 'post';
  }
  [...ul.children].forEach((li) => {
    const text = li.textContent.replace(/\*\s*$/, '').trim();
    const id = nextId('footer-field');
    const field = document.createElement('div');
    field.className = 'footer-field';
    const label = document.createElement('label');
    label.htmlFor = id;
    label.textContent = `${text} *`;
    const input = document.createElement('input');
    input.id = id;
    input.name = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    input.type = /e-?mail/i.test(text) ? 'email' : 'text';
    input.required = true;
    if (input.type === 'email') field.classList.add('footer-field-full');
    field.append(label, input);
    form.append(field);
  });
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'footer-button';
  submit.textContent = link.textContent.trim();
  form.append(submit);
  if (href.startsWith('#')) form.addEventListener('submit', (e) => e.preventDefault());
  ul.remove();
  link.closest('p')?.remove();
  section.append(form);
}

/** Bottom bar: the first image-link list is social icons, other lists are inline links. */
function buildBottom(section) {
  const lists = [...section.querySelectorAll(':scope > ul')];
  lists.forEach((ul) => {
    if (ul.querySelector('a img')) {
      ul.className = 'footer-social';
      ul.querySelectorAll('a').forEach((a) => {
        a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', `${a.querySelector('img').alt}. Opens in new tab`);
      });
    } else {
      ul.className = 'footer-legal';
    }
  });
  const end = document.createElement('div');
  end.className = 'footer-bottom-end';
  end.append(...section.querySelectorAll(':scope > ul, :scope > p:not(:has(img))'));
  section.append(end);
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children];
  const band = document.createElement('div');
  band.className = 'footer-band';
  const inner = document.createElement('div');
  inner.className = 'footer-inner';
  const main = document.createElement('div');
  main.className = 'footer-main';
  const columns = document.createElement('div');
  columns.className = 'footer-columns';
  const info = document.createElement('div');
  info.className = 'footer-info';

  sections.forEach((section) => {
    const role = classify(section);
    section.classList.add('footer-section', `footer-role-${role}`);
    if (role === 'choice') {
      buildChoice(section);
      decorateButtons(section);
      band.append(section);
    } else if (role === 'form') {
      buildForm(section);
      decorateButtons(section);
      main.append(section);
    } else if (role === 'bottom') {
      buildBottom(section);
      inner.append(section);
    } else if (role === 'brand') {
      decorateButtons(section);
      const ctas = document.createElement('div');
      ctas.className = 'footer-ctas';
      ctas.append(...section.querySelectorAll(':scope > .footer-button-wrapper'));
      section.append(ctas);
      inner.prepend(section);
    } else {
      decorateButtons(section);
      // a section with a button leads the column; plain info sections sit side by side below it
      if (section.querySelector('.footer-button')) columns.append(section);
      else info.append(section);
    }
  });

  if (info.children.length) columns.append(info);
  main.prepend(columns);
  const bottom = inner.querySelector('.footer-role-bottom');
  inner.insertBefore(main, bottom);

  const wrapper = document.createElement('div');
  wrapper.className = 'footer-wrapper-inner';
  if (band.children.length) wrapper.append(band);
  wrapper.append(inner);
  block.append(wrapper);
}
