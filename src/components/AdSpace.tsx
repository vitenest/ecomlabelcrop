import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AD_PLACES, AD_RAILS, adsEnabled, adsPreview, type AdUnit } from '../lib/ads';

/** undefined until the page runs in a browser, because the finished HTML is the same for all screens. */
function useMedia(query: string): boolean | undefined {
  const [matches, setMatches] = useState<boolean>();
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function Unit({ slot, width, height, onEmpty }: AdUnit & { onEmpty: (empty: boolean) => void }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element || adsPreview()) return;
    // The ad script marks every slot it knows, also when no ad is running there.
    const check = () => onEmpty(!element.childElementCount);
    const observer = new MutationObserver(check);
    observer.observe(element, { childList: true, attributeFilter: ['data-vitenest-filled'] });
    const timer = setTimeout(check, 8000); // the script is blocked, or the slot does not exist
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  if (adsPreview()) {
    return (
      <div
        className="flex max-w-full flex-col items-center justify-center overflow-hidden bg-well text-center text-xs leading-snug text-muted"
        style={{ width, height }}
      >
        <span>
          {width} × {height}
        </span>
        {height > 50 && <span>{slot}</span>}
      </div>
    );
  }
  return <div ref={host} data-vitenest-slot={slot} className="max-w-full" style={{ width }} />;
}

/** Keeps the place of an ad free so the page does not jump, and gives it back when there is no ad. */
export function AdSpace({ place, className = '' }: { place: keyof typeof AD_PLACES; className?: string }) {
  const isDesktop = useMedia('(min-width: 768px)');
  const [empty, setEmpty] = useState(false);
  if (!adsEnabled()) return null;

  const { phone, desktop } = AD_PLACES[place];
  const current = isDesktop ? desktop : phone;
  const heights = { '--phone': `${phone.height}px`, '--desktop': `${desktop.height}px` } as CSSProperties;
  return (
    <aside aria-label="Advertisement" className={empty ? 'hidden' : className}>
      <p className="mb-1 text-center text-[0.6875rem] leading-none text-muted">Advertisement</p>
      <div className="flex min-h-(--phone) justify-center md:min-h-(--desktop)" style={heights}>
        {isDesktop !== undefined && <Unit key={current.slot} {...current} onEmpty={setEmpty} />}
      </div>
    </aside>
  );
}

/** A tall ad beside the page, only where the screen has room to spare. */
export function AdRail({ side }: { side: keyof typeof AD_RAILS }) {
  const isWide = useMedia('(min-width: 1200px)');
  const [empty, setEmpty] = useState(false);
  return (
    <div
      className={`absolute inset-y-0 hidden w-40 pt-6 wide:block ${side === 'left' ? 'left-[max(1.5rem,calc(50%-48rem))]' : 'right-[max(1.5rem,calc(50%-48rem))]'}`}
    >
      {isWide && (
        <aside aria-label="Advertisement" className={`sticky top-6 ${empty ? 'invisible' : ''}`}>
          <p className="mb-1 text-center text-[0.6875rem] leading-none text-ink">Advertisement</p>
          <Unit {...AD_RAILS[side]} onEmpty={setEmpty} />
        </aside>
      )}
    </div>
  );
}
