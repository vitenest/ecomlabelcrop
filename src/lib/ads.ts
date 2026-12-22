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

declare global {
  interface Window {
    /** The list of places with an ad, asked for in the page head. See adHints. */
    __ADS__?: Promise<{ slots: Slot[] }>;
  }
}

let running: Promise<Slot[]> | undefined;

export const embedListUrl = (origin: string, key: string) => `${origin}/embed/${key}`;

function askForSlots(): Promise<Slot[]> {
  running ??= (
    window.__ADS__ ??
    fetch(embedListUrl(settings.vitenestOrigin, settings.vitenestKey)).then((response) => response.json())
  )
    .then(({ slots }) => slots ?? [])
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

const AD_CONTENT = 'img,iframe,video,canvas,a[href],[style*="background-image"]';

/** True once something of an ad can be seen. Networks draw it in frames, which can hold more frames. */
function hasContent(root: ParentNode): boolean {
  return [...root.querySelectorAll<HTMLElement>(AD_CONTENT)].some((item) => {
    const { width, height } = item.getBoundingClientRect();
    if (width < 20 || height < 20) return false;
    if (item.tagName === 'IMG') return (item as HTMLImageElement).complete;
    if (item.tagName === 'VIDEO') return (item as HTMLVideoElement).readyState >= 2;
    if (item.tagName !== 'IFRAME') return true;
    // A frame of another website cannot be read, which also means that it has answered.
    const inside = (item as HTMLIFrameElement).contentDocument;
    return !inside || hasContent(inside);
  });
}

/** An ad network can have no ad to show, or be blocked. The page does not wait for it longer than this. */
const LONGEST_WAIT = 8000;

/** Resolves when every ad on the screen has loaded, at once if they are already there or there are none. */
export function adsOnScreen(): Promise<void> {
  if (!adsEnabled() || adsPreview() || isFinding()) return Promise.resolve();
  const start = performance.now();
  return new Promise((resolve) => {
    const check = () => {
      const waiting = [...document.querySelectorAll('[role=group][aria-label=Advertisement]')].some((group) => {
        const { top, bottom, width } = group.getBoundingClientRect();
        return width > 0 && bottom > 0 && top < window.innerHeight && !hasContent(group);
      });
      if (!waiting || performance.now() - start > LONGEST_WAIT) resolve();
      else setTimeout(check, 100);
    };
    // The page may still have to show the places of a page that was just opened.
    void askForSlots().then(() => setTimeout(check, 50));
  });
}

/**
 * Runs in the page head, so the ad list is asked for before anything else has loaded. Setting up the connection to an ad
 * network takes the longest, so that starts as soon as the list names it.
 */
const EARLY_ADS = `window.__ADS__=fetch(URL_,{priority:"high"}).then(function(r){return r.json()});
__ADS__.then(function(d){var seen={};d.slots.forEach(function(s){s.ads.forEach(function(a){(a.code||"").replace(/src=["']((?:https?:)?[/][/][^/"']+)/g,function(_,o){if(seen[o])return;seen[o]=1;var l=document.createElement("link");l.rel="preconnect";l.href=o;document.head.append(l)})})})}).catch(function(){})`;

/** Opens the connection to ViteNest and fetches the ad list and script while the page itself still loads. */
export function adHints(origin: string, key: string): string {
  if (!key) return '';
  const attr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return [
    `<link rel="preconnect" href="${attr(origin)}">`,
    `<link rel="preconnect" href="${attr(origin)}" crossorigin>`,
    `<script>${EARLY_ADS.replace('URL_', () => JSON.stringify(embedListUrl(origin, key)).replace(/</g, '\\u003c'))}</script>`,
    `<link rel="preload" href="${attr(origin)}/embed.js" as="script" fetchpriority="high">`,
  ].join('\n    ');
}
