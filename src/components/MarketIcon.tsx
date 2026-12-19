import type { ReactNode } from 'react';
import type { PlatformId } from '../lib/platforms';

const line = { fill: 'none', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The official app icons, in public/markets. */
const OFFICIAL: PlatformId[] = ['flipkart', 'meesho', 'amazon', 'myntra', 'ajio', 'jiomart', 'snapdeal'];

/** Own drawings, for the tools without a marketplace and for GlowRoad, which has no app in the stores any more. */
const DRAWN: Partial<Record<PlatformId, ReactNode>> = {
  auto: (
    <>
      <path
        fill="var(--icon-mark, var(--surface))"
        d="M11 5.5c.6 3.600 1.900 4.900 5.500 5.500-3.600.6-4.900 1.900-5.500 5.500-.6-3.600-1.900-4.900-5.500-5.500 3.600-.6 4.900-1.900 5.500-5.500z"
      />
      <path
        fill="var(--icon-mark, var(--surface))"
        d="M17 14c.3 1.700.9 2.300 2.500 2.600-1.600.3-2.200.9-2.500 2.600-.3-1.700-.9-2.300-2.500-2.600 1.600-.3 2.200-.9 2.500-2.600z"
      />
    </>
  ),
  glowroad: (
    <>
      <circle cx="12" cy="12" r="3" fill="var(--icon-mark, var(--surface))" />
      <path
        {...line}
        strokeWidth={1.9}
        stroke="var(--icon-mark, var(--surface))"
        d="M12 5.500v1M12 17.500v1M5.500 12h1M17.500 12h1M7.400 7.400l.7.7M15.900 15.900l.7.7M7.400 16.600l.7-.7M15.900 8.100l.7-.7"
      />
    </>
  ),
  website: (
    <g {...line} strokeWidth={1.7} stroke="var(--icon-mark, var(--surface))">
      <circle cx="12" cy="12" r="6.500" />
      <path d="M5.500 12h13M12 5.500c2 1.900 2.800 4 2.800 6.500s-.8 4.600-2.800 6.500c-2-1.900-2.800-4-2.800-6.500s.8-4.600 2.800-6.500z" />
    </g>
  ),
  custom: (
    <path
      {...line}
      strokeWidth={1.9}
      stroke="var(--icon-mark, var(--surface))"
      d="M8.500 5.500v10h10M5.500 8.500h10v10"
    />
  ),
};

export function MarketIcon({ id, className = 'size-6' }: { id: PlatformId; className?: string }) {
  if (OFFICIAL.includes(id)) {
    return (
      <img
        src={`/markets/${id}.webp`}
        alt=""
        width="28"
        height="28"
        className={`shrink-0 rounded-[27%] ${className}`}
      />
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="24" height="24" rx="6.500" fill="currentColor" />
      {DRAWN[id]}
    </svg>
  );
}
