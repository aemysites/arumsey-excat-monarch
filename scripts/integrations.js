/*
 * Site integrations migrated from https://ottawamission.com (catalog/integrations.json).
 *
 * The source site has no consent manager and loads its tags without a consent banner,
 * so the tags below load ungated, the same way.
 * Tags run only on the live hosts (never on localhost, *.aem.page or *.aem.live).
 * Check mode (local preview only): add ?integrations=check on localhost to run them for testing.
 */
import { loadScript } from './aem.js';

// The live hostnames: the one place to edit when the site's domain changes.
export const LIVE_HOSTS = ['ottawamission.com', 'www.ottawamission.com'];

// Google Tag Manager container used across the source site.
const GTM_CONTAINER_ID = 'GTM-KJ7X89';

function isCheckMode() {
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  return local && new URLSearchParams(window.location.search).get('integrations') === 'check';
}

export function integrationsActive() {
  return LIVE_HOSTS.includes(window.location.hostname) || isCheckMode();
}

function loadGoogleTagManager() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`, { async: '' });
}

/** Loads the site's tags (called from the delayed phase). */
export default function loadIntegrations() {
  if (isCheckMode()) {
    // No consent manager on the source: tags are ungated, so granting consent changes nothing.
    window.excatIntegrations = { grantConsent: () => {} };
  }
  if (!integrationsActive()) return;
  loadGoogleTagManager();
}
