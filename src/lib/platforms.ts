export type PlatformId =
  | 'auto'
  | 'amazon'
  | 'flipkart'
  | 'meesho'
  | 'myntra'
  | 'ajio'
  | 'jiomart'
  | 'snapdeal'
  | 'glowroad'
  | 'custom';

export type PresetId = 'thermal-4x6' | 'a4-4up' | 'a4-2up';

export interface NormalizedCrop {
  /** 0..1 from left */
  x: number;
  /** 0..1 from top */
  y: number;
  /** 0..1 width */
  width: number;
  /** 0..1 height */
  height: number;
}

export interface PlatformConfig {
  id: PlatformId;
  label: string;
  /** Default label-only crop (top-left normalized) when Remove Invoice is ON */
  labelOnlyCrop: NormalizedCrop;
  /** Full-page or label+invoice crop when Remove Invoice is OFF */
  withInvoiceCrop: NormalizedCrop;
}

export const PLATFORMS: PlatformConfig[] = [
  {
    id: 'auto',
    label: 'Auto-Detect',
    labelOnlyCrop: { x: 0.03, y: 0.02, width: 0.94, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'amazon',
    label: 'Amazon',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'flipkart',
    label: 'Flipkart',
    labelOnlyCrop: { x: 0.03, y: 0.02, width: 0.94, height: 0.47 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'meesho',
    label: 'Meesho',
    labelOnlyCrop: { x: 0.03, y: 0.02, width: 0.94, height: 0.46 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'myntra',
    label: 'Myntra',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'ajio',
    label: 'Ajio',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'jiomart',
    label: 'JioMart',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'snapdeal',
    label: 'Snapdeal',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'glowroad',
    label: 'GlowRoad',
    labelOnlyCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.47 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
  {
    id: 'custom',
    label: 'Custom',
    labelOnlyCrop: { x: 0.05, y: 0.05, width: 0.9, height: 0.45 },
    withInvoiceCrop: { x: 0, y: 0, width: 1, height: 1 },
  },
];

export function getPlatformLabel(id: PlatformId): string {
  return PLATFORMS.find((p) => p.id === id)?.label ?? 'Auto-Detect';
}

export function detectPlatformFromText(text: string): Exclude<PlatformId, 'auto' | 'custom'> {
  const lower = text.toLowerCase();
  if (lower.includes('flipkart') || lower.includes('ekart')) return 'flipkart';
  if (lower.includes('meesho') || lower.includes('valmo')) return 'meesho';
  if (lower.includes('amazon') || lower.includes('atspl')) return 'amazon';
  if (lower.includes('myntra')) return 'myntra';
  if (lower.includes('ajio') || lower.includes('reliance retail')) return 'ajio';
  if (lower.includes('jiomart')) return 'jiomart';
  if (lower.includes('snapdeal')) return 'snapdeal';
  if (lower.includes('glowroad')) return 'glowroad';
  return 'flipkart';
}
