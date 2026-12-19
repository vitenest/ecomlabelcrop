export type MarketplaceId =
  | 'amazon'
  | 'flipkart'
  | 'meesho'
  | 'myntra'
  | 'ajio'
  | 'jiomart'
  | 'snapdeal'
  | 'glowroad';

export type PlatformId = 'auto' | MarketplaceId | 'custom';
export type PresetId = 'thermal-4x6' | 'a4-4up' | 'a4-2up';

export const PRESETS: { id: PresetId; label: string; hint: string; perSheet: number }[] = [
  { id: 'thermal-4x6', label: '4×6 thermal', hint: '1 label per page', perSheet: 1 },
  { id: 'a4-4up', label: 'A4, 4 labels', hint: '2 × 2 sheet', perSheet: 4 },
  { id: 'a4-2up', label: 'A4, 2 labels', hint: '2 per sheet', perSheet: 2 },
];

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  auto: 'Auto-detect',
  flipkart: 'Flipkart',
  meesho: 'Meesho',
  amazon: 'Amazon',
  myntra: 'Myntra',
  ajio: 'Ajio',
  jiomart: 'JioMart',
  snapdeal: 'Snapdeal',
  glowroad: 'GlowRoad',
  custom: 'Custom',
};

export const PLATFORM_IDS = Object.keys(PLATFORM_LABELS) as PlatformId[];

const SIGNS: [MarketplaceId, RegExp][] = [
  ['flipkart', /flipkart|ekart/i],
  ['meesho', /meesho|valmo/i],
  ['myntra', /myntra/i],
  ['jiomart', /jiomart/i],
  ['ajio', /ajio|reliance retail/i],
  ['snapdeal', /snapdeal/i],
  ['glowroad', /glowroad/i],
  ['amazon', /amazon|atspl/i],
];

/** Returns null when the text names no marketplace, for example in scanned PDFs. */
export function detectPlatform(text: string): MarketplaceId | null {
  return SIGNS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}
