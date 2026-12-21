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

/** The list of places with an ad. The page head preloads the same address, so this answer is often already here. */
export const embedListUrl = (origin: string, key: string) => `${origin}/embed/${key}`;

function askForSlots(): Promise<Slot[]> {
  running ??= fetch(embedListUrl(settings.vitenestOrigin, settings.vitenestKey))
    .then(async (response) => (response.ok ? ((await response.json()) as { slots: Slot[] }).slots : []))
    .catch(() => []);
  return running;
}

/** Asks ViteNest once which places have an ad, so the others can close at once. The ad script reuses the answer. */
export async function hasAd(place: string, device: Device): Promise<boolean> {
  if (adsPreview() || isFinding()) return true;
  return (await askForSlots()).some(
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

/**
 * Starts the ads as soon as the page is interactive, without waiting for every image and font. The script is async and
 * the PDF tools only load when a file is chosen, so this does not slow the tool down.
 */
export function loadAds() {
  if (!settings.vitenestKey || document.querySelector('script[data-site]')) return;
  void askForSlots();
  if (isFinding()) listAllPlaces();
  const script = document.createElement('script');
  script.async = true;
  script.src = `${settings.vitenestOrigin}/embed.js`;
  script.dataset.site = settings.vitenestKey;
  document.body.append(script);
}

/** Opens the connection to ViteNest and fetches the ad list and script while the page itself still loads. */
export function adHints(origin: string, key: string): string {
  if (!key) return '';
  const attr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return [
    `<link rel="preconnect" href="${attr(origin)}">`,
    `<link rel="preconnect" href="${attr(origin)}" crossorigin>`,
    `<link rel="preload" href="${attr(embedListUrl(origin, key))}" as="fetch" crossorigin>`,
    `<link rel="preload" href="${attr(origin)}/embed.js" as="script">`,
  ].join('\n    ');
}
