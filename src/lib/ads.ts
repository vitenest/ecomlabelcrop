/**
 * Ads from the ViteNest ad manager. The website key is public: it is made in the ViteNest admin panel
 * and only works on this website's own domain. Without a key the site shows no ad spaces.
 */
const SITE_KEY = import.meta.env.VITE_VITENEST_SITE_KEY?.trim() ?? '';
const ORIGIN = import.meta.env.VITE_VITENEST_ORIGIN?.trim() || 'https://vitenest.com';

export const adsEnabled = SITE_KEY !== '';

/** Waits until the page has loaded, so ads never slow down the tool. */
export function loadAds() {
  if (!adsEnabled || document.querySelector('script[data-site]')) return;
  const insert = () => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `${ORIGIN}/embed.js`;
    script.dataset.site = SITE_KEY;
    document.body.append(script);
  };
  if (document.readyState === 'complete') insert();
  else window.addEventListener('load', insert, { once: true });
}
