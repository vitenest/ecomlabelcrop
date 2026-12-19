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

export type Device = 'mobile' | 'tablet' | 'desktop';

/** The names are the places in the ViteNest admin panel, which has an ad for each device. The sizes keep room free. */
export const AD_PLACES = slots.places;
export const AD_RAILS = slots.rails;

/** "Find ad places" in ViteNest opens the site with a token and then shows the places instead of ads. */
function isFinding(): boolean {
  if (location.hash.includes('vitenest-scan=')) return true;
  try {
    return sessionStorage.getItem('vitenest-scan') !== null;
  } catch {
    return false;
  }
}

interface Slot {
  key: string;
  place: string;
  device: Device | 'all';
  ads: unknown[];
}

let running: Promise<Slot[]> | undefined;

/** Asks ViteNest once which places have an ad, so the others can close at once. The ad script reuses the answer. */
export async function hasAd(place: string, device: Device): Promise<boolean> {
  if (adsPreview() || isFinding()) return true;
  running ??= fetch(`${settings.vitenestOrigin}/embed/${settings.vitenestKey}`)
    .then(async (response) => (response.ok ? ((await response.json()) as { slots: Slot[] }).slots : []))
    .catch(() => []);
  return (await running).some(
    (slot) =>
      (slot.place || slot.key) === place && (slot.device === 'all' || slot.device === device) && slot.ads.length > 0,
  );
}

/** Lets ViteNest find every place on the first page, also those that only show once a PDF is open. */
function listAllPlaces() {
  const list = document.createElement('div');
  list.hidden = true;
  for (const place of [...Object.keys(AD_PLACES), ...Object.keys(AD_RAILS)]) {
    const tag = document.createElement('div');
    tag.dataset.vitenestSlot = place;
    list.append(tag);
  }
  document.body.append(list);
}

/** Waits until the page has loaded, so ads never slow down the tool. */
export function loadAds() {
  if (!settings.vitenestKey || document.querySelector('script[data-site]')) return;
  const insert = () => {
    if (isFinding()) listAllPlaces();
    const script = document.createElement('script');
    script.async = true;
    script.src = `${settings.vitenestOrigin}/embed.js`;
    script.dataset.site = settings.vitenestKey;
    document.body.append(script);
  };
  if (document.readyState === 'complete') insert();
  else window.addEventListener('load', insert, { once: true });
}
