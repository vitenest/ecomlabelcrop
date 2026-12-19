import { useEffect, useState, type CSSProperties } from 'react';
import { AD_PLACES, AD_RAILS, adsEnabled, adsPreview, hasAd, type Device } from '../lib/ads';

/** Same limits as ViteNest. undefined until the page runs in a browser, because the finished HTML fits all screens. */
function useDevice(): Device | undefined {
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

/** Keeps the place of an ad free so the page does not jump, and gives it back when there is no ad. */
export function AdSpace({ place, className = '' }: { place: keyof typeof AD_PLACES; className?: string }) {
  const device = useDevice();
  const empty = useIsEmpty(place, device);
  if (!adsEnabled() || empty) return null;

  const { phone, desktop } = AD_PLACES[place];
  const heights = { '--phone': `${phone.height}px`, '--desktop': `${desktop.height}px` } as CSSProperties;
  return (
    <aside aria-label="Advertisement" className={className}>
      <p className="mb-1 text-center text-[0.6875rem] leading-none text-muted">Advertisement</p>
      <div className="flex min-h-(--phone) justify-center md:min-h-(--desktop)" style={heights}>
        {/* The key makes a new place when the screen changes to another device, which has its own ad. */}
        {device && <Unit key={device} place={place} device={device} {...(device === 'mobile' ? phone : desktop)} />}
      </div>
    </aside>
  );
}

/** A tall ad beside the page, only where the screen has room to spare. */
export function AdRail({ side }: { side: keyof typeof AD_RAILS }) {
  const device = useDevice();
  const empty = useIsEmpty(side, device);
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
      className={`absolute inset-y-0 hidden w-40 pt-6 wide:block ${side === 'left-side' ? 'left-[max(1.5rem,calc(50%-48rem))]' : 'right-[max(1.5rem,calc(50%-48rem))]'}`}
    >
      {isWide && device && !empty && (
        <aside aria-label="Advertisement" className="sticky top-6">
          <p className="mb-1 text-center text-[0.6875rem] leading-none text-ink">Advertisement</p>
          <Unit place={side} device={device} {...AD_RAILS[side]} />
        </aside>
      )}
    </div>
  );
}
