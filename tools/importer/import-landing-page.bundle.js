/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-landing-page.js
  var import_landing_page_exports = {};
  __export(import_landing_page_exports, {
    default: () => import_landing_page_default
  });

  // tools/importer/parsers/hero-donation.js
  function parse(element, { document }) {
    const ACCOUNT_KEY = "AGBPCSCJ";
    const DEFAULT_FORM_ID = "XEBAXCBA";
    const media = element.querySelector(":scope > .ratio") || element;
    let bg = null;
    const desktopImg = media.querySelector("img.d-lg-block");
    if (desktopImg) bg = desktopImg.closest("picture") || desktopImg;
    if (!bg) bg = media.querySelector("picture") || media.querySelector("img");
    if (bg && bg.closest(".hero-content")) bg = null;
    const contentRoot = element.querySelector(".hero-content") || element;
    const content = [];
    const heading = contentRoot.querySelector("h1, h2, h3");
    if (heading) content.push(heading);
    contentRoot.querySelectorAll(":scope > p, :scope > ul, :scope > ol, :scope > h4, :scope > h5, :scope > h6").forEach((el) => {
      if (el.textContent.trim() || el.querySelector("img")) content.push(el);
    });
    contentRoot.querySelectorAll("a.btn, .btn-wrapper a, .buttons a, .cta a").forEach((a) => {
      if (a.closest(".donation-form")) return;
      if (content.some((c) => c.contains(a))) return;
      if (!a.textContent.trim()) return;
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = a.href;
      link.textContent = a.textContent.trim();
      p.append(link);
      content.push(p);
    });
    const iframe = element.querySelector("iframe.fun-element-donationForm");
    const formContainer = element.querySelector(".donation-form");
    if (iframe || formContainer) {
      const formId = iframe && iframe.id && iframe.id.trim() || DEFAULT_FORM_ID;
      const url = `https://cdn.fundraiseup.com/widget/${ACCOUNT_KEY}#${formId}`;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = url;
      p.append(a);
      content.push(p);
    }
    const cells = [];
    if (bg) cells.push([bg]);
    cells.push([content]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-donation", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-feature.js
  function parse2(element, { document }) {
    const row = element.querySelector(".row") || element;
    const cols = [...row.querySelectorAll(':scope > [class*="col"]')];
    const cellsRow = [];
    cols.forEach((col) => {
      const hasText = col.textContent.trim().length > 0;
      if (!hasText) {
        const pic = col.querySelector("picture") || col.querySelector("img");
        if (pic) cellsRow.push(pic);
        return;
      }
      const content = [];
      col.querySelectorAll(":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > p, :scope > ul, :scope > ol, :scope > blockquote").forEach((el) => {
        if (el.textContent.trim() || el.querySelector("img, picture")) content.push(el);
      });
      cellsRow.push(content.length ? content : col);
    });
    if (row.classList && row.classList.contains("flex-lg-row-reverse")) cellsRow.reverse();
    const cells = cellsRow.length ? [cellsRow] : [[element.textContent.trim()]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-services.js
  function parse3(element, { document }) {
    const buttons = [...element.querySelectorAll('button[data-bs-toggle="collapse"], button.--tab')].filter((b, i, arr) => arr.indexOf(b) === i);
    const panels = [...element.querySelectorAll(".collapse-tab, .collapse")].filter((p) => !p.parentElement.closest(".collapse"));
    const cells = [];
    buttons.forEach((button, i) => {
      const label = button.textContent.replace(/\s+/g, " ").trim();
      if (!label) return;
      const targetSel = button.getAttribute("data-bs-target") || "";
      const targetId = button.getAttribute("aria-controls") || targetSel.replace(/^#/, "");
      let panel = targetId ? panels.find((p) => p.id === targetId) : null;
      if (!panel) panel = panels[i];
      const content = [];
      let image = "";
      if (panel) {
        const contentRoot = panel.querySelector(".tabs-content") || panel;
        contentRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote").forEach((el) => {
          if (el.parentElement.closest("p, ul, ol, blockquote") && contentRoot.contains(el.parentElement.closest("p, ul, ol, blockquote"))) return;
          if (el.closest(".ratio")) return;
          if (el.textContent.trim()) content.push(el);
        });
        const pic = panel.querySelector(".ratio picture") || panel.querySelector("picture") || panel.querySelector("img");
        if (pic && !(contentRoot !== panel && contentRoot.contains(pic))) image = pic;
      }
      cells.push([label, content.length ? content : "", image]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-services", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo.js
  function cssVarUrl(el, name) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const re = new RegExp(`${name}\\s*:\\s*url\\((?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\\)`, "i");
    const m = style.match(re);
    return m ? m[1].trim() : null;
  }
  function parse4(element, { document }) {
    const cards = [...element.querySelectorAll(".call-to-action")];
    const cells = [];
    cards.forEach((card) => {
      let icon = "";
      const iconUrl = cssVarUrl(card.querySelector('[style*="--call-to-action-icon"]'), "--call-to-action-icon");
      if (iconUrl) {
        const img = document.createElement("img");
        img.src = /\.svg$/i.test(iconUrl) ? `${iconUrl}?v=1` : iconUrl;
        const title = card.querySelector("h1, h2, h3, h4, h5, h6");
        img.alt = title ? `${title.textContent.trim()} icon` : "icon";
        icon = img;
      } else {
        const pic = card.querySelector("picture, img");
        if (pic) icon = pic;
      }
      const body = [];
      const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) body.push(heading);
      card.querySelectorAll(":scope > p").forEach((p) => {
        if (p.textContent.trim()) body.push(p);
      });
      card.querySelectorAll("a[href]").forEach((a) => {
        if (body.some((b) => b.contains(a))) return;
        if (!a.textContent.trim()) return;
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = a.href;
        link.textContent = a.textContent.trim();
        p.append(link);
        body.push(p);
      });
      cells.push([icon, body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function cssVarUrl2(el, name) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const re = new RegExp(`${name}\\s*:\\s*url\\((?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\\)`, "i");
    const m = style.match(re);
    return m ? m[1].trim() : null;
  }
  function parse5(element, { document }) {
    const cards = [...element.querySelectorAll(".impact-stat")];
    const cells = [];
    cards.forEach((card) => {
      const media = [];
      const photo = card.querySelector(".impact-stat-image picture") || card.querySelector("picture");
      if (photo) media.push(photo);
      const iconUrl = cssVarUrl2(card.querySelector('[style*="--impact-stat-icon"]'), "--impact-stat-icon");
      if (iconUrl) {
        const img = document.createElement("img");
        img.src = /\.svg$/i.test(iconUrl) ? `${iconUrl}?v=1` : iconUrl;
        img.alt = "icon";
        media.push(img);
      }
      const body = [];
      const stat = card.querySelector(".impact-stat-stat") || card;
      const heading = stat.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const counter = heading.querySelector(".counter");
        if (counter && !counter.textContent.trim() && counter.getAttribute("data-target")) {
          counter.textContent = Number(counter.getAttribute("data-target")).toLocaleString("en-US");
        }
        body.push(heading);
      }
      const descParts = [];
      [...stat.childNodes].forEach((n) => {
        if (n === heading) return;
        const t = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (t) descParts.push(t);
      });
      if (descParts.length) {
        const p = document.createElement("p");
        p.textContent = descParts.join(" ");
        body.push(p);
      }
      cells.push([media, body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  function parse6(element, { document }) {
    const posts = [...element.querySelectorAll(".post")];
    const cells = [];
    posts.forEach((post) => {
      const pic = post.querySelector(".ratio picture") || post.querySelector("picture") || post.querySelector("img");
      const body = [];
      const content = post.querySelector(".post-content") || post;
      const heading = content.querySelector("h1, h2, h3, h4, h5, h6");
      const tagEl = content.querySelector("span.color-blue, .post-category, .category");
      if (tagEl && tagEl.textContent.trim() && !(heading && heading.contains(tagEl))) {
        const p = document.createElement("p");
        p.textContent = tagEl.textContent.trim();
        body.push(p);
      }
      if (heading) body.push(heading);
      const linkP = [...content.querySelectorAll("p")].find((p) => p.querySelector("a[href]"));
      let a = linkP ? linkP.querySelector("a[href]") : content.querySelector("a[href]");
      if (a) {
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = a.href;
        link.textContent = a.textContent.trim() || "Read More";
        p.append(link);
        body.push(p);
      }
      cells.push([pic || "", body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/ottawamission-cleanup.js
  var CATALOG_RULES = [
    {
      rule: 'body [class*="modal"]:not(nav *)',
      pages: ["https://ottawamission.com/"]
    }
  ];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      let path = u.pathname.replace(/\/+$/, "");
      if (!path) path = "";
      return `${u.hostname.replace(/^www\./, "")}${path}${u.search}`;
    } catch (e) {
      return String(url).replace(/^https?:\/\/(www\.)?/, "").replace(/\/+(\?|$)/, "$1");
    }
  }
  function getPageUrl(document, payload) {
    const candidates = [
      payload && payload.params && payload.params.originalURL,
      payload && payload.url,
      document && document.documentURI,
      document && document.URL
    ];
    const found = candidates.find((c) => c && /^https?:\/\//.test(c) && !/localhost|127\.0\.0\.1/.test(c));
    return found || "";
  }
  function findForPage(map, pageUrl) {
    if (!map || !pageUrl) return null;
    const key = normalizeUrl(pageUrl);
    const match = Object.keys(map).find((k) => normalizeUrl(k) === key);
    return match ? map[match] : null;
  }
  function safeQueryAll(root, selector) {
    try {
      return [...root.querySelectorAll(selector)];
    } catch (e) {
      return [];
    }
  }
  function removeAll(root, selectors) {
    selectors.forEach((sel) => safeQueryAll(root, sel).forEach((el) => el.remove()));
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      const pageUrl = getPageUrl(document, payload);
      const pageSelectors = findForPage(template.pageCleanup, pageUrl) || [];
      pageSelectors.forEach((sel) => {
        const matches = safeQueryAll(document, sel);
        if (matches.length === 1) matches[0].remove();
      });
      const key = normalizeUrl(pageUrl);
      CATALOG_RULES.forEach(({ rule, pages }) => {
        if (!pages.some((p) => normalizeUrl(p) === key)) return;
        safeQueryAll(document, rule).forEach((el) => {
          if (!el.isConnected) return;
          if (el.closest("main") || el.querySelector("main")) return;
          el.remove();
        });
      });
    }
    if (hookName === "afterTransform") {
      removeAll(element, [".section.wp-block-hidden-desktop.wp-block-hidden-mobile.wp-block-hidden-tablet"]);
      const funSelectors = [
        'iframe[class*="fun-"]',
        '[class^="fun-"]',
        '[class*=" fun-"]',
        '[id^="__fun"]',
        'iframe[title="Donation Form"]',
        'iframe[src="about:blank"]'
      ];
      funSelectors.forEach((sel) => {
        safeQueryAll(element, sel).forEach((el) => {
          if (el.closest(".--page-hero-donation, .hero-donation, table")) return;
          el.remove();
        });
      });
      removeAll(element, [
        "header",
        "#header",
        "footer",
        "#footer-donation",
        "nav",
        ".skip-link",
        "#search-lightbox",
        ".mobile-search-form",
        '[class*="cookie"]',
        '[id*="cookie"]',
        '[id^="a11y-speak"]',
        ".a11y-speak-region",
        '[id^="batBeacon"]',
        'iframe[id^="gform_ajax_frame"]',
        "script",
        "style",
        "noscript",
        "link"
      ]);
      safeQueryAll(element, "a.btn").forEach((a) => {
        if (a.closest("table") || a.closest("strong, em")) return;
        const wrapper = document.createElement(/-outline/.test(a.className) ? "em" : "strong");
        a.replaceWith(wrapper);
        wrapper.append(a);
      });
      safeQueryAll(element, "a[href]").forEach((a) => {
        let url;
        try {
          url = new URL(a.getAttribute("href"));
        } catch (e) {
          return;
        }
        if (!/^(www\.)?ottawamission\.com$/i.test(url.hostname)) return;
        if (url.searchParams.has("lang") || /\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
        a.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
      });
      safeQueryAll(element, "[data-rocket-location-hash], [data-fru-id], [onclick], [data-bs-toggle], [data-bs-target]").forEach((el) => {
        ["data-rocket-location-hash", "data-fru-id", "onclick", "data-bs-toggle", "data-bs-target"].forEach((a) => el.removeAttribute(a));
      });
    }
  }

  // tools/importer/transformers/ottawamission-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
    if (hookName === "beforeTransform") {
      const found = sections.map((section) => ({ section, el: findSectionElement(element, section) })).filter((s) => s.el);
      for (let i = found.length - 1; i >= 0; i -= 1) {
        const { section, el } = found[i];
        const isFirst = i === 0;
        if (isFirst && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (isFirst) hr.setAttribute("data-excat-section-first", "true");
        el.before(hr);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!marker) continue;
        let end = marker.nextElementSibling;
        while (end && end.tagName !== "HR") end = end.nextElementSibling;
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (end) end.before(meta);
        else marker.parentElement.append(meta);
        if (marker.hasAttribute("data-excat-section-first")) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER);
        }
      }
    }
  }

  // tools/importer/import-landing-page.js
  var PAGE_TEMPLATE = {
    "name": "landing-page",
    "urls": [
      "https://ottawamission.com/",
      "https://ottawamission.com/100-meals-a-month/",
      "https://ottawamission.com/100-repas-par-mois/?lang=fr-ca",
      "https://ottawamission.com/?lang=fr-ca",
      "https://ottawamission.com/about-homelessness/",
      "https://ottawamission.com/about-homelessness/?lang=fr-ca",
      "https://ottawamission.com/accessibilite/?lang=fr-ca",
      "https://ottawamission.com/accueil/la-defense-des-interets/?lang=fr-ca",
      "https://ottawamission.com/addiction-trauma-services/?lang=fr-ca",
      "https://ottawamission.com/all-programs-and-services/",
      "https://ottawamission.com/all-programs-and-services/?lang=fr-ca",
      "https://ottawamission.com/camion-repas-de-la-mission-dottawa-horaire-hebdomadaire/?lang=fr-ca",
      "https://ottawamission.com/careers/",
      "https://ottawamission.com/carrieres/?lang=fr-ca",
      "https://ottawamission.com/chaplaincy-support/",
      "https://ottawamission.com/collectez-des-fonds-pour-nous/?lang=fr-ca",
      "https://ottawamission.com/contact-us/",
      "https://ottawamission.com/corporate-giving/",
      "https://ottawamission.com/devenir-benevole/?lang=fr-ca",
      "https://ottawamission.com/don-ponctuel/?lang=fr-ca",
      "https://ottawamission.com/donate-a-car/",
      "https://ottawamission.com/donate-items/",
      "https://ottawamission.com/donnez-un-vehicule/?lang=fr-ca",
      "https://ottawamission.com/dons-dactions-et-de-titres/?lang=fr-ca",
      "https://ottawamission.com/dons-en-biens/?lang=fr-ca",
      "https://ottawamission.com/etats-financiers/?lang=fr-ca",
      "https://ottawamission.com/evenements/?lang=fr-ca",
      "https://ottawamission.com/events/",
      "https://ottawamission.com/facons-de-donner/?lang=fr-ca",
      "https://ottawamission.com/financial-statements/",
      "https://ottawamission.com/fundraise-for-us/",
      "https://ottawamission.com/give-monthly/",
      "https://ottawamission.com/give-monthly/?lang=fr-ca",
      "https://ottawamission.com/giving-tuesday/",
      "https://ottawamission.com/health-services/",
      "https://ottawamission.com/home/advocacy/",
      "https://ottawamission.com/home/advocacy/advocacy-action/",
      "https://ottawamission.com/impact-reports/",
      "https://ottawamission.com/legacy-giving/",
      "https://ottawamission.com/legacy-giving/?lang=fr-ca",
      "https://ottawamission.com/make-a-one-time-gift/",
      "https://ottawamission.com/nos-dirigeants/?lang=fr-ca",
      "https://ottawamission.com/ottawa-mission-food-truck-weekly-schedule/",
      "https://ottawamission.com/our-history/",
      "https://ottawamission.com/our-history/?lang=fr-ca",
      "https://ottawamission.com/our-people/",
      "https://ottawamission.com/partner-with-us-corp/?lang=fr-ca",
      "https://ottawamission.com/politique-de-confidentialite/?lang=fr-ca",
      "https://ottawamission.com/privacy-policy-2/",
      "https://ottawamission.com/programs/abri-durgence/?lang=fr-ca",
      "https://ottawamission.com/programs/addiction-trauma-services/",
      "https://ottawamission.com/programs/chaplaincy-support/",
      "https://ottawamission.com/programs/client-services/",
      "https://ottawamission.com/programs/client-services/discovery-university/",
      "https://ottawamission.com/programs/client-services/mca-stepping-stones-learning-centre/",
      "https://ottawamission.com/programs/client-services/power-of-expression-art-program/",
      "https://ottawamission.com/programs/emergency-shelter/",
      "https://ottawamission.com/programs/food-programs/",
      "https://ottawamission.com/programs/food-programs/?lang=fr-ca",
      "https://ottawamission.com/programs/formation-professionnelle/?lang=fr-ca",
      "https://ottawamission.com/programs/formation-professionnelle/programme-de-formation-en-services-alimentaires/?lang=fr-ca",
      "https://ottawamission.com/programs/formation-professionnelle/programme-de-formation-en-services-dentretien/?lang=fr-ca",
      "https://ottawamission.com/programs/health-services/",
      "https://ottawamission.com/programs/housing-services/",
      "https://ottawamission.com/programs/job-training/",
      "https://ottawamission.com/programs/job-training/food-services-training-program/",
      "https://ottawamission.com/programs/job-training/maintenance-services-training-program/",
      "https://ottawamission.com/programs/services-aux-clients/?lang=fr-ca",
      "https://ottawamission.com/programs/services-aux-clients/centre-dapprentissage-stepping-stones-mca-ottawa/?lang=fr-ca",
      "https://ottawamission.com/programs/services-aux-clients/programme-darts-expressifs/?lang=fr-ca",
      "https://ottawamission.com/programs/services-aux-clients/universite-de-la-decouverte/?lang=fr-ca",
      "https://ottawamission.com/programs/services-daumonerie/?lang=fr-ca",
      "https://ottawamission.com/programs/services-de-logement/?lang=fr-ca",
      "https://ottawamission.com/programs/services-de-sante/?lang=fr-ca",
      "https://ottawamission.com/programs/services-en-matiere-de-dependance-et-des-traumatismes/?lang=fr-ca",
      "https://ottawamission.com/rapports-dimpact/?lang=fr-ca",
      "https://ottawamission.com/rebuildinglives/",
      "https://ottawamission.com/recherche-et-rapports/?lang=fr-ca",
      "https://ottawamission.com/research-reports/",
      "https://ottawamission.com/sponsor-the-blue-door-gala/",
      "https://ottawamission.com/stocks-securities/",
      "https://ottawamission.com/veuillez-nous-contacter/?lang=fr-ca",
      "https://ottawamission.com/volunteer/",
      "https://ottawamission.com/ways-to-give/"
    ],
    "description": "Full-width hero banner with title, followed by stacked content sections such as image-and-text columns, card grids, tabs, forms and testimonials",
    "blocks": [
      {
        "name": "hero-donation",
        "instances": [
          "#content > .section.--page-hero.--page-hero-donation"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#content > div.section-6b09bb4f6ca50.section.--page-hero.--page-hero-donation.--black.position-relative"
          ]
        }
      },
      {
        "name": "columns-feature",
        "instances": [
          "#content > .section.--flexible-content:not(.wp-block-hidden-desktop)"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#content > div.section-6b09bb4f6cbe2.section.--flexible-content.--white.--large.position-relative",
            "#content > div.section-6b09bb4f6cc2e.section.--flexible-content.--blue.--large.position-relative"
          ]
        }
      },
      {
        "name": "tabs-services",
        "instances": [
          ".section.--tabs [id^='accordion-']"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#accordion-6b09bb4f6ccef"
          ]
        }
      },
      {
        "name": "cards-promo",
        "instances": [
          ".section.--call-to-action > div > .row"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#content > div.section-6b09bb4f6cd72.section.--call-to-action.--white.--large.position-relative > div > div.row.row-cols-1.row-cols-md-2.row-cols-xl-3.gy-3.gy-md-4.gx-4.justify-content-center"
          ]
        }
      },
      {
        "name": "cards-icon",
        "instances": [
          ".section.--impact-stats > div > .row"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#content > div.section-6b09bb4f6cdbc.section.--impact-stats.--white.--large.position-relative > div > div.row.row-cols-1.row-cols-md-2.row-cols-lg-3.g-3.justify-content-center"
          ]
        }
      },
      {
        "name": "cards-article",
        "instances": [
          ".section.--news > div > .row"
        ],
        "pageInstances": {
          "https://ottawamission.com/": [
            "#content > div.section-6b09bb4f7dea5.section.--news.--black.--large.position-relative > div > div.row.gy-3.justify-content-center"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "hero",
        "name": "Donation hero",
        "selector": [
          "#content > .section.--page-hero"
        ],
        "style": "dark",
        "blocks": [
          "hero-donation"
        ],
        "defaultContent": []
      },
      {
        "id": "feature-white",
        "name": "Feature (white)",
        "selector": [
          "#content > .section.--flexible-content.--white:not(.wp-block-hidden-desktop)"
        ],
        "style": null,
        "blocks": [
          "columns-feature"
        ],
        "defaultContent": []
      },
      {
        "id": "feature-blue",
        "name": "Feature (blue)",
        "selector": [
          "#content > .section.--flexible-content.--blue"
        ],
        "style": "brand-blue",
        "blocks": [
          "columns-feature"
        ],
        "defaultContent": []
      },
      {
        "id": "programs",
        "name": "Programs and services tabs",
        "selector": [
          "#content > .section.--tabs"
        ],
        "style": null,
        "blocks": [
          "tabs-services"
        ],
        "defaultContent": [
          ".section.--tabs > .container > .content-width",
          ".section.--tabs .mt-5.text-center"
        ]
      },
      {
        "id": "call-to-action",
        "name": "Get involved cards",
        "selector": [
          "#content > .section.--call-to-action"
        ],
        "style": "accent-heading",
        "blocks": [
          "cards-promo"
        ],
        "defaultContent": [
          ".section.--call-to-action > div > .content-width"
        ]
      },
      {
        "id": "impact-stats",
        "name": "Impact stats",
        "selector": [
          "#content > .section.--impact-stats"
        ],
        "style": "accent-heading",
        "blocks": [
          "cards-icon"
        ],
        "defaultContent": [
          ".section.--impact-stats > div > .content-width"
        ]
      },
      {
        "id": "news",
        "name": "Latest stories",
        "selector": [
          "#content > .section.--news"
        ],
        "style": "dark",
        "blocks": [
          "cards-article"
        ],
        "defaultContent": [
          ".section.--news > div > .content-width",
          ".section.--news > div > .text-center.mt-5"
        ]
      }
    ],
    "pageCleanup": {
      "https://ottawamission.com/": [
        "#XMLJHPHB",
        "#search-lightbox"
      ]
    }
  };
  var parsers = {
    "hero-donation": parse,
    "columns-feature": parse2,
    "tabs-services": parse3,
    "cards-promo": parse4,
    "cards-icon": parse5,
    "cards-article": parse6
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_landing_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_landing_page_exports);
})();
