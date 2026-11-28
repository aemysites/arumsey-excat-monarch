function isImageOnly(el) {
  if (!el.querySelector('picture, img')) return false;
  const clone = el.cloneNode(true);
  clone.querySelectorAll('picture, img').forEach((p) => p.remove());
  return clone.textContent.trim() === '';
}

/**
 * A paragraph whose only content is a bare URL link (link text = href) is an embed,
 * e.g. the donation form. Returns the URL or null.
 */
function getEmbedUrl(p) {
  const a = p.querySelector('a[href]');
  if (!a || p.children.length !== 1 || p.textContent.trim() !== a.textContent.trim()) return null;
  const text = a.textContent.trim();
  if (!/^https?:\/\//i.test(text) || text.replace(/\/$/, '') !== a.href.replace(/\/$/, '')) return null;
  return a.href;
}

/**
 * Loads the Fundraise Up installation script once for an account key
 * (the vendor's standard loader: a call queue on window.FundraiseUp, then the widget script).
 */
function loadFundraiseUp(accountKey) {
  if (window.FundraiseUp) return;
  const methods = ['call', 'catch', 'on', 'once', 'set', 'then', 'track', 'openCheckout'];
  const queue = (name) => (typeof name === 'function'
    ? (...args) => { queue.l.push([args]); return queue; }
    : (...args) => { queue.l.push([name, args]); return queue; });
  queue.l = [];
  queue.s = Date.now();
  queue.v = 5;
  queue.h = window.location.href;
  methods.forEach((m) => { queue[m] = queue(m); });
  window.FundraiseUp = queue;
  const inject = () => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://cdn.fundraiseup.com/widget/${accountKey}`;
    document.head.append(script);
  };
  // the widget's frames can keep the page's load event pending; inject it after load
  if (document.readyState === 'complete') inject();
  else window.addEventListener('load', inject, { once: true });
}

/**
 * A Fundraise Up config link: https://cdn.fundraiseup.com/widget/<ACCOUNT>#<FORM_ID>.
 * Renders the vendor's placeholder link, which its script replaces with the embedded form.
 */
function buildFundraiseUp(url) {
  const { hostname, pathname, hash } = new URL(url);
  if (hostname !== 'cdn.fundraiseup.com') return null;
  const accountKey = pathname.split('/').filter(Boolean)[1];
  const formId = hash.replace('#', '');
  if (!accountKey || !formId) return null;
  const wrapper = document.createElement('div');
  wrapper.className = 'hero-donation-embed hero-donation-fundraiseup';
  const placeholder = document.createElement('a');
  placeholder.href = `#${formId}`;
  placeholder.style.display = 'none';
  wrapper.append(placeholder);
  loadFundraiseUp(accountKey);
  return wrapper;
}

function buildEmbed(url, title) {
  const vendor = buildFundraiseUp(url);
  if (vendor) return vendor;
  const wrapper = document.createElement('div');
  wrapper.className = 'hero-donation-embed';
  const iframe = document.createElement('iframe');
  iframe.src = url;
  iframe.title = title || 'Donation form';
  iframe.setAttribute('loading', 'lazy');
  iframe.setAttribute('allow', 'payment');
  wrapper.append(iframe);
  return wrapper;
}

export default function decorate(block) {
  const media = document.createElement('div');
  media.className = 'hero-donation-media';
  const content = document.createElement('div');
  content.className = 'hero-donation-content';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (isImageOnly(cell)) {
        media.append(...cell.querySelectorAll('picture, :scope > img'));
        return;
      }
      [...cell.children].forEach((el) => {
        if (el.tagName === 'P' && isImageOnly(el) && !media.children.length) {
          media.append(...el.querySelectorAll('picture'));
          return;
        }
        if (el.tagName === 'P') {
          const url = getEmbedUrl(el);
          if (url) {
            content.append(buildEmbed(url, block.querySelector('h1, h2')?.textContent.trim()));
            return;
          }
          const a = el.querySelector('a');
          if (a && el.textContent.trim() === a.textContent.trim()) el.classList.add('hero-donation-cta');
        }
        content.append(el);
      });
    });
  });

  // hero image is LCP: keep it eager
  media.querySelectorAll('img').forEach((img) => {
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
  });

  // content first (as on the source); the photo is positioned behind it
  const children = [content];
  if (media.children.length) children.push(media);
  else block.classList.add('hero-donation-no-image');
  block.replaceChildren(...children);
}
