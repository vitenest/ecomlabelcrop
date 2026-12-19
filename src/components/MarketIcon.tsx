import type { ReactNode } from 'react';
import type { PlatformId } from '../lib/platforms';

const line = { fill: 'none', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Own drawings in the colours sellers know, not the logos of the marketplaces. */
const ICONS: Record<PlatformId, { tile: string; mark: ReactNode }> = {
  auto: {
    tile: '#171717',
    mark: (
      <>
        <path
          fill="#fff"
          d="M11 5.5c.6 3.600 1.900 4.900 5.500 5.500-3.600.6-4.900 1.900-5.500 5.500-.6-3.600-1.900-4.900-5.500-5.500 3.600-.6 4.900-1.900 5.500-5.500z"
        />
        <path
          fill="#ff5a2e"
          d="M17 14c.3 1.700.9 2.300 2.500 2.600-1.600.3-2.200.9-2.500 2.600-.3-1.700-.9-2.300-2.500-2.600 1.600-.3 2.200-.9 2.500-2.600z"
        />
      </>
    ),
  },
  flipkart: {
    tile: '#2874f0',
    mark: (
      <>
        <path fill="#ffe11b" d="M4.800 8.300h14.400l-1.200 11.200H6z" />
        <path {...line} strokeWidth={1.5} stroke="#ffe11b" d="M8.300 8c.2-4.600 7.200-4.600 7.400 0" />
        <path
          {...line}
          strokeWidth={2}
          stroke="#2874f0"
          d="M14.300 10.900h-.7a1.800 1.800 0 0 0-1.800 1.800v4.600M9.900 13.800h3.700"
        />
      </>
    ),
  },
  meesho: {
    tile: '#9f2089',
    mark: (
      <path
        {...line}
        strokeWidth={2.6}
        stroke="#ffb3e9"
        d="M6.500 16.500v-4.700a2.750 2.750 0 0 1 5.500 0v4.700M12 11.800a2.750 2.750 0 0 1 5.500 0v4.700"
      />
    ),
  },
  amazon: {
    tile: '#232f3e',
    mark: (
      <>
        <circle cx="11.300" cy="10" r="2.700" {...line} strokeWidth={2} stroke="#fff" />
        <path {...line} strokeWidth={2} stroke="#fff" d="M14 7.200v5.600" />
        <path
          {...line}
          strokeWidth={1.8}
          stroke="#ff9900"
          d="M6.500 15.800c3.300 2.300 7.500 2.300 10.700.2M17.600 18l.3-2.500-2.500-.2"
        />
      </>
    ),
  },
  myntra: {
    tile: '#ffe9ee',
    mark: (
      <>
        <path {...line} strokeWidth={2.8} stroke="#f13ab1" d="M6.500 16.500 9.300 8l2.700 6" />
        <path {...line} strokeWidth={2.8} stroke="#fd913c" d="m12 14 2.700-6 2.800 8.500" />
      </>
    ),
  },
  ajio: {
    tile: '#2c4152',
    mark: <path {...line} stroke="#f3d9a4" d="m7 17 5-10.500L17 17M9.100 13.300h5.800" />,
  },
  jiomart: {
    tile: '#0078ad',
    mark: (
      <>
        <path {...line} strokeWidth={1.9} stroke="#fff" d="M5.500 7h1.800l1.600 7.300h7.300L18 9H7.800" />
        <circle cx="10" cy="17.300" r="1.300" fill="#fff" />
        <circle cx="15.300" cy="17.300" r="1.300" fill="#fff" />
      </>
    ),
  },
  snapdeal: {
    tile: '#e40046',
    mark: <path {...line} stroke="#fff" d="M16.500 9.300 12 6.700 7.500 9.300l9 5.400-4.500 2.600-4.500-2.600" />,
  },
  glowroad: {
    tile: '#f26a1b',
    mark: (
      <>
        <circle cx="12" cy="12" r="3" fill="#fff" />
        <path
          {...line}
          strokeWidth={1.9}
          stroke="#fff"
          d="M12 5.500v1M12 17.500v1M5.500 12h1M17.500 12h1M7.400 7.400l.7.7M15.900 15.900l.7.7M7.400 16.600l.7-.7M15.900 8.100l.7-.7"
        />
      </>
    ),
  },
  custom: {
    tile: '#e4e8f2',
    mark: <path {...line} strokeWidth={1.9} stroke="#33415c" d="M8.500 5.500v10h10M5.500 8.500h10v10" />,
  },
};

export function MarketIcon({ id, className = 'size-6' }: { id: PlatformId; className?: string }) {
  const { tile, mark } = ICONS[id];
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="24" height="24" rx="6.500" fill={tile} />
      {mark}
    </svg>
  );
}
