import { useEffect, useState, type CSSProperties } from 'react';
import { AD_PLACES, AD_RAILS, adsEnabled, adsPreview, hasAd, type Device } from '../lib/ads';

/** Same limits as ViteNest. undefined until the page runs in a browser, because the finished HTML fits all screens. */
export function useDevice(): Device | undefined {
  const [device, setDevice] = useState<Device>();
  useEffect(() => {
    const tablet = window.matchMedia('(min-width: 768px)');
    const desktop = window.matchMedia('(min-width: 1024px)');
    const update = () => setDevice(desktop.matches ? 'desktop' : tablet.matches ? 'tablet' : 'mobile');
    update();
    for (const media of [tablet, desktop]) media.addEventListener('change', update);
    return () => {
      for (const media of [tablet, desktop]) media.removeEventListener('change', update);
    };
  }, []);
  return device;
}

/** True as soon as it is known that no ad runs in this place. */
function useIsEmpty(place: string, device: Device | undefined): boolean {
  const [empty, setEmpty] = useState(false);
  useEffect(() => {
    if (!device || !adsEnabled()) return;
    let current = true;
    hasAd(place, device).then((found) => current && setEmpty(!found));
    return () => {
      current = false;
    };
  }, [place, device]);
  return empty;
}

interface UnitProps {
  place: string;
  width: number;
  height: number;
  device: Device;
}

function Unit({ place, width, height, device }: UnitProps) {
  if (adsPreview()) {
    return (
      <div
        className="flex max-w-full flex-col items-center justify-center overflow-hidden bg-well text-center text-xs leading-snug text-muted"
        style={{ width, height }}
      >
        <span>
          {width} × {height}
        </span>
        {height > 50 && <span>{place}</span>}
      </div>
    );
  }
  // Filled by the ViteNest script. A 728 px banner is a little wider than the text on an upright tablet.
  return (
    <div
      data-vitenest-slot={place}
      className="shrink-0"
      style={{ width: device === 'mobile' ? '100%' : `max(100%, ${width}px)` }}
    />
  );
}

/**
 * Keeps the place of an ad free so the page does not jump, and gives it back when there is no ad.
 * Not an <aside>, because ViteNest would take that for the sidebar of the page.
 */
export function AdSpace({ place, className = '' }: { place: keyof typeof AD_PLACES; className?: string }) {
  const device = useDevice();
  const empty = useIsEmpty(place, device);
  if (!adsEnabled() || empty) return null;

  const { phone, desktop } = AD_PLACES[place];
  const heights = { '--phone': `${phone.height}px`, '--desktop': `${desktop.height}px` } as CSSProperties;
  return (
    <div role="group" aria-label="Advertisement" className={className}>
      <p className="mb-1 text-center text-[0.6875rem] leading-none text-muted">Advertisement</p>
      <div className="flex min-h-(--phone) justify-center md:min-h-(--desktop)" style={heights}>
        {/* The key makes a new place when the screen changes to another device, which has its own ad. */}
        {device && <Unit key={device} place={place} device={device} {...(device === 'mobile' ? phone : desktop)} />}
      </div>
    </div>
  );
}

/**
 * The "Top of the page" ad of ViteNest, which its script places by itself: under the header, else at the start of the
 * first visible <main> or #content. The header is in a <section> and <main> has no box of its own, so it comes here.
 */
export function TopAd({ className = '' }: { className?: string }) {
  const device = useDevice();
  const empty = useIsEmpty('top', device);
  if (!adsEnabled() || adsPreview() || empty) return null;
  return (
    <div role="group" aria-label="Advertisement" className={className}>
      <p className="mb-1 text-center text-[0.6875rem] leading-none">Advertisement</p>
      {/* React leaves what the script adds in here alone. The key asks for a new ad on another kind of device. */}
      <div key={device} id="content" className="min-h-[50px] md:min-h-[60px] lg:min-h-[90px] [&>div]:m-0!" />
    </div>
  );
}

/** A tall ad beside the page, only where the screen has room to spare. */
export function AdRail({ side }: { side: 'left' | 'right' }) {
  const device = useDevice();
  const empty = useIsEmpty('sidebar', device);
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1200px)');
    const update = () => setIsWide(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return (
    <div
      className={`absolute inset-y-0 hidden w-40 pt-6 wide:block ${side === 'left' ? 'left-[max(1.5rem,calc(50%-48rem))]' : 'right-[max(1.5rem,calc(50%-48rem))]'}`}
    >
      {isWide && device && !empty && (
        <div role="group" aria-label="Advertisement" className="sticky top-6">
          <p className="mb-1 text-center text-[0.6875rem] leading-none text-ink">Advertisement</p>
          <Unit place="sidebar" device={device} {...AD_RAILS.sidebar} />
        </div>
      )}
    </div>
  );
}
