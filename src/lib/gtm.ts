/** Google Tag Manager. Only used when the owner has saved a container ID in the admin page. */
import { settings } from './settings';

/** Waits until the page has loaded, like the ads. Moving between pages is seen by Tag Manager's own history trigger. */
export function loadGtm() {
  const { gtmId } = settings;
  if (!gtmId || document.querySelector('script[data-gtm]')) return;
  const insert = () => {
    const win = window as Window & { dataLayer?: unknown[] };
    win.dataLayer ??= [];
    win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.dataset.gtm = gtmId;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
    document.head.append(script);
  };
  if (document.readyState === 'complete') insert();
  else window.addEventListener('load', insert, { once: true });
}
