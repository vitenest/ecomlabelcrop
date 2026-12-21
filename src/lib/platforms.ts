export type MarketplaceId = 'amazon' | 'flipkart' | 'meesho' | 'myntra' | 'ajio' | 'jiomart' | 'snapdeal' | 'glowroad';

/** Where an order comes from. */
export type SourceId = MarketplaceId | 'website';
export type PlatformId = 'auto' | SourceId | 'custom';
export type PresetId = 'thermal-4x6' | 'a6' | 'a5' | 'a4-1up' | 'a4-2up' | 'a4-4up';

interface Preset {
  id: PresetId;
  label: string;
  hint: string;
  perSheet: 1 | 2 | 4;
  /** Width and height in points. */
  paper: [number, number];
}

const A4: Preset['paper'] = [595.28, 841.89];

export const PRESETS: Preset[] = [
  { id: 'thermal-4x6', label: 'Thermal 4×6', hint: '1 label per page', perSheet: 1, paper: [288, 432] },
  { id: 'a4-1up', label: 'A4', hint: '1 label per A4 page', perSheet: 1, paper: A4 },
  { id: 'a4-2up', label: 'A4 2 in 1', hint: '2 labels on one A4 sheet', perSheet: 2, paper: A4 },
  { id: 'a4-4up', label: 'A4 4 in 1', hint: '4 labels on one A4 sheet', perSheet: 4, paper: A4 },
  { id: 'a6', label: 'A6', hint: '1 label per page', perSheet: 1, paper: [297.64, 419.53] },
  { id: 'a5', label: 'A5', hint: '1 label per page', perSheet: 1, paper: [419.53, 595.28] },
];

export const presetOf = (id: PresetId) => PRESETS.find((preset) => preset.id === id)!;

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
  website: 'Your website',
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
