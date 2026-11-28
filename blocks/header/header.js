/*
 * Header block.
 * Reads the nav fragment (content/nav.plain.html) and renders, from its four sections:
 *   brand (logo) · utility (top-bar links) · sections (dropdown menus) · tools (CTA buttons).
 * All copy, links and images come from the fragment; this file only builds controls and behavior.
 */

// mobile-first: the inline desktop nav appears at 1200px, the tablet top bar at 900px
const isDesktop = window.matchMedia('(width >= 1200px)');
const isTablet = window.matchMedia('(width >= 900px)');

/**
 * Fetches the nav fragment: /content first (local preview), then the site root (DA/EDS).
 * @returns {Promise<Element|null>} a container holding the fragment's sections
 */
async function fetchNav() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  container.dataset.base = new URL('./', resp.url).pathname;
  return container;
}

/** Resolves the fragment's relative image paths against the fragment's own folder. */
function fixImagePaths(root) {
  const base = root.dataset.base || '/';
  root.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^(https?:|\/|data:)/.test(src)) img.setAttribute('src', `${base}${src}`);
  });
}

/** Builds a button with a text label. */
function button(className, label, attrs = {}) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  if (label) btn.textContent = label;
  Object.entries(attrs).forEach(([k, v]) => btn.setAttribute(k, v));
  return btn;
}

/** Text of a list item, excluding its nested lists. */
function ownText(li) {
  return [...li.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE || (n.nodeType === Node.ELEMENT_NODE && n.tagName !== 'UL'))
    .map((n) => n.textContent)
    .join('')
    .trim();
}

/** Turns a link wrapped in <strong> into a pill button. */
function decorateButtons(root) {
  root.querySelectorAll('strong > a, b > a').forEach((a) => {
    a.classList.add('nav-button');
    a.parentElement.replaceWith(a);
  });
}

function closeAllDrops(nav, except) {
  nav.querySelectorAll('[aria-expanded="true"][data-drop]').forEach((btn) => {
    if (btn !== except) btn.setAttribute('aria-expanded', 'false');
  });
  const sections = nav.querySelector('.nav-sections');
  if (sections && !sections.querySelector('[aria-expanded="true"][data-drop]')) {
    sections.classList.remove('is-drilled');
  }
}

function toggleDrop(nav, btn, force) {
  const expand = force ?? btn.getAttribute('aria-expanded') !== 'true';
  closeAllDrops(nav, btn);
  btn.setAttribute('aria-expanded', String(expand));
  const sections = nav.querySelector('.nav-sections');
  if (sections && btn.closest('.nav-sections')) sections.classList.toggle('is-drilled', expand && !isDesktop.matches);
}

function toggleMenu(nav, force) {
  const hamburger = nav.querySelector('.nav-hamburger button');
  const expand = force ?? nav.getAttribute('aria-expanded') !== 'true';
  nav.setAttribute('aria-expanded', String(expand));
  hamburger.setAttribute('aria-expanded', String(expand));
  hamburger.setAttribute('aria-label', expand ? 'Close navigation' : 'Open navigation');
  document.body.classList.toggle('nav-open', expand && !isDesktop.matches);
  if (!expand) closeAllDrops(nav);
}

/**
 * Sections: each top-level item with a nested list becomes a dropdown trigger and panel.
 * A nested item with its own list becomes a labelled group; long groups flow in two columns.
 */
function buildSections(section) {
  const wrapper = document.createElement('div');
  wrapper.className = 'nav-sections';
  const list = section.querySelector('ul');
  if (!list) return wrapper;
  list.classList.add('nav-sections-list');
  [...list.children].forEach((li, i) => {
    const sub = li.querySelector(':scope > ul');
    if (!sub) return;
    const label = ownText(li);
    li.classList.add('nav-drop');
    const panelId = `nav-panel-${i}`;
    const trigger = button('nav-drop-trigger', label, {
      'aria-expanded': 'false', 'aria-controls': panelId, 'data-drop': '',
    });
    const panel = document.createElement('div');
    panel.className = 'nav-panel';
    panel.id = panelId;
    const back = button('nav-back', label, { 'aria-label': `Back from ${label}` });
    panel.append(back);
    const groups = [...sub.children].filter((g) => g.querySelector(':scope > ul'));
    if (groups.length) {
      const grid = document.createElement('div');
      grid.className = 'nav-panel-groups';
      groups.forEach((g) => {
        const groupList = g.querySelector(':scope > ul');
        const group = document.createElement('div');
        group.className = 'nav-group';
        const groupLabel = document.createElement('p');
        groupLabel.className = 'nav-group-label';
        groupLabel.textContent = ownText(g);
        const links = groupList.querySelectorAll(':scope > li:not(:has(.nav-button))');
        if (links.length > 6) group.classList.add('nav-group-wide');
        group.append(groupLabel, groupList);
        grid.append(group);
      });
      panel.append(grid);
      sub.remove();
    } else {
      sub.classList.add('nav-panel-list');
      panel.append(sub);
    }
    li.replaceChildren(trigger, panel);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrop(trigger.closest('nav'), trigger);
    });
    back.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrop(trigger.closest('nav'), trigger, false);
    });
  });
  wrapper.append(list);
  return wrapper;
}

/**
 * Tools: a link item with a nested list becomes a split button (link + arrow toggling the list);
 * other items are CTA buttons.
 */
function buildTools(section) {
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  const list = section.querySelector('ul');
  if (!list) return tools;
  [...list.children].forEach((li, i) => {
    const sub = li.querySelector(':scope > ul');
    const item = document.createElement('div');
    item.className = 'nav-tool';
    if (sub) {
      const link = li.querySelector(':scope > a');
      link.classList.add('nav-split-link');
      const panelId = `nav-tool-panel-${i}`;
      const toggle = button('nav-split-toggle', '', {
        'aria-expanded': 'false', 'aria-controls': panelId, 'aria-label': `More about ${link.textContent.trim()}`, 'data-drop': '',
      });
      const panel = document.createElement('div');
      panel.className = 'nav-tool-panel';
      panel.id = panelId;
      sub.classList.add('nav-tool-panel-list');
      panel.append(sub);
      item.classList.add('nav-split');
      item.append(link, toggle, panel);
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDrop(tools.closest('nav'), toggle);
      });
    } else {
      item.append(...li.childNodes);
    }
    tools.append(item);
  });
  decorateButtons(tools);
  return tools;
}

/** Utility bar: icon links; a link whose text mentions search opens the search dialog. */
function buildUtility(section, nav) {
  const utility = document.createElement('div');
  utility.className = 'nav-utility';
  const list = section.querySelector('ul');
  if (!list) return utility;
  list.classList.add('nav-utility-list');
  list.querySelectorAll('a').forEach((a) => {
    const text = a.textContent.trim();
    if (a.querySelector('img')) a.classList.add('nav-utility-pill');
    else if (/search/i.test(text)) {
      const searchBtn = button('nav-search-toggle', '', { 'aria-label': text, 'aria-haspopup': 'dialog' });
      searchBtn.dataset.searchUrl = a.getAttribute('href');
      a.replaceWith(searchBtn);
      searchBtn.addEventListener('click', () => nav.querySelector('.nav-search-dialog').showModal());
    } else if (text.length <= 3) a.classList.add('nav-utility-lang');
  });
  utility.append(list);
  return utility;
}

/** Search dialog with a form posting to the fragment's search link. */
function buildSearch(nav) {
  const toggle = nav.querySelector('.nav-search-toggle');
  const dialog = document.createElement('dialog');
  dialog.className = 'nav-search-dialog';
  const form = document.createElement('form');
  form.method = 'get';
  form.action = toggle?.dataset.searchUrl || '/search';
  form.setAttribute('role', 'search');
  const label = document.createElement('label');
  label.htmlFor = 'nav-search-input';
  label.textContent = toggle?.getAttribute('aria-label') || 'Search';
  label.className = 'nav-visually-hidden';
  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.id = 'nav-search-input';
  input.placeholder = 'Search For';
  const submit = button('nav-search-submit', '', { 'aria-label': 'Search', type: 'submit' });
  submit.type = 'submit';
  const close = button('nav-search-close', '', { 'aria-label': 'Close search' });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  form.append(label, input, submit);
  dialog.append(close, form);
  return dialog;
}

/** Mobile-only copies: the drawer extras and the bottom CTA bar. */
function buildMobileExtras(nav, utility, tools) {
  const drawerTop = document.createElement('div');
  drawerTop.className = 'nav-drawer-top';
  utility.querySelectorAll('a').forEach((a) => {
    const copy = a.cloneNode(true);
    copy.querySelectorAll('img').forEach((img) => img.remove());
    copy.className = a.classList.contains('nav-utility-pill') ? 'nav-button nav-button-outline' : 'nav-utility-lang';
    // language switch first, as on the source's mobile menu
    if (copy.classList.contains('nav-utility-lang')) drawerTop.prepend(copy);
    else drawerTop.append(copy);
  });
  const drawerBottom = tools.cloneNode(true);
  drawerBottom.className = 'nav-tools nav-drawer-tools';
  drawerBottom.querySelectorAll('[id]').forEach((el) => { el.id = `${el.id}-drawer`; });
  drawerBottom.querySelectorAll('[aria-controls]').forEach((el) => el.setAttribute('aria-controls', `${el.getAttribute('aria-controls')}-drawer`));
  const searchForm = nav.querySelector('.nav-search-dialog form')?.cloneNode(true);
  if (searchForm) {
    searchForm.classList.add('nav-drawer-search');
    searchForm.querySelectorAll('[id]').forEach((el) => { el.id = `${el.id}-drawer`; });
    searchForm.querySelector('label')?.setAttribute('for', 'nav-search-input-drawer');
  }

  const bottomBar = tools.cloneNode(true);
  bottomBar.className = 'nav-tools nav-bottom-bar';
  bottomBar.querySelectorAll('[id]').forEach((el) => { el.id = `${el.id}-bar`; });
  bottomBar.querySelectorAll('[aria-controls]').forEach((el) => el.setAttribute('aria-controls', `${el.getAttribute('aria-controls')}-bar`));
  // CTA order on the mobile bar: plain buttons first, then the split button
  bottomBar.append(...[...bottomBar.children].filter((c) => c.classList.contains('nav-split')));

  [drawerBottom, bottomBar].forEach((copy) => copy.querySelectorAll('.nav-split-toggle').forEach((toggle) => {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrop(nav, toggle);
    });
  }));

  // the food truck pill becomes an icon-only square on small screens
  const pill = utility.querySelector('.nav-utility-pill');
  let iconLink = null;
  if (pill) {
    iconLink = pill.cloneNode(true);
    iconLink.className = 'nav-icon-link';
    iconLink.setAttribute('aria-label', pill.textContent.trim());
    [...iconLink.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .forEach((n) => n.remove());
  }
  return {
    drawerTop, drawerBottom, searchForm, bottomBar, iconLink,
  };
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;
  fixImagePaths(fragment);
  const [brandSec, utilitySec, sectionsSec, toolsSec] = [...fragment.children];

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-expanded', 'false');
  nav.setAttribute('aria-label', 'Main');

  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  if (brandSec) brand.append(...brandSec.childNodes);

  const utility = utilitySec ? buildUtility(utilitySec, nav) : document.createElement('div');
  const sections = sectionsSec ? buildSections(sectionsSec) : document.createElement('div');
  decorateButtons(sections);
  const tools = toolsSec ? buildTools(toolsSec) : document.createElement('div');

  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  const hamburgerBtn = button('nav-hamburger-btn', '', { 'aria-controls': 'nav', 'aria-expanded': 'false', 'aria-label': 'Open navigation' });
  hamburgerBtn.innerHTML = '<span class="nav-hamburger-label">Menu</span><span class="nav-hamburger-icon"></span>';
  hamburger.append(hamburgerBtn);
  hamburgerBtn.addEventListener('click', () => toggleMenu(nav));

  const main = document.createElement('div');
  main.className = 'nav-main';
  main.append(brand, sections, tools);

  nav.append(utility, main);
  nav.append(buildSearch(nav));
  const extras = buildMobileExtras(nav, utility, tools);
  sections.prepend(extras.drawerTop);
  sections.append(extras.drawerBottom);
  if (extras.searchForm) sections.append(extras.searchForm);
  const actions = document.createElement('div');
  actions.className = 'nav-actions';
  if (extras.iconLink) actions.append(extras.iconLink);
  actions.append(hamburger);
  main.append(actions);
  nav.append(extras.bottomBar);

  // close panels on outside click and Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-panel, .nav-tool-panel')) closeAllDrops(nav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (nav.querySelector('[aria-expanded="true"][data-drop]')) closeAllDrops(nav);
    else if (nav.getAttribute('aria-expanded') === 'true') toggleMenu(nav, false);
  });

  // crossing breakpoints: reset the drawer, the hamburger and open panels
  const reset = () => {
    closeAllDrops(nav);
    toggleMenu(nav, false);
  };
  isDesktop.addEventListener('change', reset);
  isTablet.addEventListener('change', reset);

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
