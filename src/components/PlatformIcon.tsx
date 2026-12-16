import { Sparkles, SlidersHorizontal } from 'lucide-react';
import type { PlatformId } from '../lib/platforms';

interface PlatformIconProps {
  platformId: PlatformId;
  className?: string;
}

export function PlatformIcon({ platformId, className = 'h-5 w-5' }: PlatformIconProps) {
  switch (platformId) {
    case 'auto':
      return (
        <span className={`inline-flex items-center justify-center rounded-md bg-blue-600/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400 ${className}`}>
          <Sparkles className="h-3.5 w-3.5" />
        </span>
      );
    case 'amazon':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#232F3E" />
          <path
            d="M7.5 14.2c2.8 2 6.5 2 9.2.2"
            stroke="#FF9900"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M15.4 13.4l1.7.4-.4 1.7"
            stroke="#FF9900"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <text x="12" y="12.2" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800" fontFamily="sans-serif">
            a
          </text>
        </svg>
      );
    case 'flipkart':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#2874F0" />
          <path d="M9 7h7v2.4h-4.3v2.2h3.6v2.3h-3.6V18H9V7z" fill="#FFE500" />
        </svg>
      );
    case 'meesho':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#F43397" />
          <path
            d="M6.5 16.5V8.2l3.3 4.5 2.2-3 2.2 3 3.3-4.5v8.3"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'myntra':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#FF3F6C" />
          <path
            d="M6.5 16.5L9.5 8l2.5 5 2.5-5 3 8.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'ajio':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#2C4152" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            A
          </text>
        </svg>
      );
    case 'jiomart':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#0078AD" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            J
          </text>
        </svg>
      );
    case 'snapdeal':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#E40046" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            S
          </text>
        </svg>
      );
    case 'glowroad':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#FF6B00" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            G
          </text>
        </svg>
      );
    case 'custom':
    default:
      return (
        <span className={`inline-flex items-center justify-center rounded-md bg-slate-500/10 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300 ${className}`}>
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </span>
      );
  }
}
