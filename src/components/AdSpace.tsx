import { useEffect, useRef, useState } from 'react';
import { adsEnabled } from '../lib/ads';

/** Make slots with these keys and sizes in the ViteNest admin panel. See README.md. */
const SLOTS = {
  'below-tool': { width: 728, height: 90, show: 'hidden md:block' },
  'below-tool-mobile': { width: 320, height: 100, show: 'md:hidden' },
  'in-content': { width: 300, height: 250, show: '' },
  sidebar: { width: 300, height: 600, show: 'hidden lg:block' },
  footer: { width: 728, height: 90, show: 'hidden md:block' },
  'footer-mobile': { width: 320, height: 100, show: 'md:hidden' },
};

/** Holds the place of an ad so the page does not jump, and gives the place back when there is none. */
export function AdSpace({ slot, className = '' }: { slot: keyof typeof SLOTS; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    // The ad script marks every slot it knows, also when no ad is running there.
    const check = () => setEmpty(!element.childElementCount);
    const observer = new MutationObserver(check);
    observer.observe(element, { childList: true, attributeFilter: ['data-vitenest-filled'] });
    const timer = setTimeout(check, 8000); // the script is blocked, or the slot does not exist
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  if (!adsEnabled) return null;
  const { width, height, show } = SLOTS[slot];
  return (
    <aside aria-label="Advertisement" className={`${show} ${className} ${empty ? 'hidden!' : ''}`}>
      <p className="mb-1 text-center text-xs text-muted">Advertisement</p>
      <div ref={host} data-vitenest-slot={slot} className="mx-auto max-w-full" style={{ width, minHeight: height }} />
    </aside>
  );
}
