/**
 * Ads are managed in the admin panel of ViteNest, the parent company: code, images or videos. The site key
 * comes from VITENEST_KEY in the host's environment settings. Without a key the live site has no ad places, and the development
 * server shows grey boxes where they would be.
 */
import slots from './ad-slots.json';
import { settings } from './settings';

/** Functions, because the server fills in the settings after this file has loaded. */
export const adsPreview = () => import.meta.env.DEV && !settings.vitenestKey;
export const adsEnabled = () => settings.vitenestKey !== '' || adsPreview();

export interface AdUnit {
  /** The slot key in the ViteNest admin panel. */
  slot: string;
  width: number;
  height: number;
}

/** Phones and larger screens have their own slots, so each gets an ad that was made for its size. */
export const AD_PLACES = slots.places;
export const AD_RAILS = slots.rails;

/** Waits until the page has loaded, so ads never slow down the tool. */
export function loadAds() {
  if (!settings.vitenestKey || document.querySelector('script[data-site]')) return;
  const insert = () => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `${settings.vitenestOrigin}/embed.js`;
    script.dataset.site = settings.vitenestKey;
    document.body.append(script);
  };
  if (document.readyState === 'complete') insert();
  else window.addEventListener('load', insert, { once: true });
}
