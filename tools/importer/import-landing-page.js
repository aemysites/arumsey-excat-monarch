/* eslint-disable */
/* global WebImporter */

import heroDonationParser from './parsers/hero-donation.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import tabsServicesParser from './parsers/tabs-services.js';
import cardsPromoParser from './parsers/cards-promo.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsArticleParser from './parsers/cards-article.js';
import cleanupTransformer from './transformers/ottawamission-cleanup.js';
import sectionsTransformer from './transformers/ottawamission-sections.js';

const PAGE_TEMPLATE = {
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

const parsers = {
  'hero-donation': heroDonationParser,
  'columns-feature': columnsFeatureParser,
  'tabs-services': tabsServicesParser,
  'cards-promo': cardsPromoParser,
  'cards-icon': cardsIconParser,
  'cards-article': cardsArticleParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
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

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
