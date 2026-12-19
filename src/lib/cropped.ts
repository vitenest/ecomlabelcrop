/** The PDFs cropped in this tab, offered on the merge page. Kept in memory only: closing or reloading the tab clears it. */
import { useSyncExternalStore } from 'react';
import type { MarketplaceId } from './platforms';

export interface CroppedPdf {
  id: string;
  name: string;
  /** Size of the original file. Together with the name it shows that a file was opened again. */
  size: number;
  platform: MarketplaceId | null;
  labels: number;
  paper: string;
  /** Stays in the list when the file is removed from the cropper. */
  downloaded: boolean;
  /** Makes the cropped PDF. */
  data: () => Promise<Uint8Array>;
}

export const croppedName = (name: string) => `${name.replace(/\.pdf$/i, '')} (cropped).pdf`;

const NONE: CroppedPdf[] = [];
let list = NONE;
let wanted: File[] | null = null;
const listeners = new Set<() => void>();

function update(next: CroppedPdf[]) {
  list = next;
  listeners.forEach((listener) => listener());
}

export function putCropped(pdf: Omit<CroppedPdf, 'downloaded'>) {
  const before = list.find((p) => p.id === pdf.id);
  if (before) return update(list.map((p) => (p === before ? { ...pdf, downloaded: before.downloaded } : p)));
  const others = list.filter((p) => p.name !== pdf.name || p.size !== pdf.size);
  update([...others, { ...pdf, downloaded: false }]);
}

export const dropCropped = (id: string) => update(list.filter((p) => p.id !== id));

export const markDownloaded = (ids: Set<string>) =>
  update(list.map((p) => (ids.has(p.id) ? { ...p, downloaded: true } : p)));

export const isDownloaded = (id: string) => list.some((p) => p.id === id && p.downloaded);

/** The merge page opens with every cropped PDF already added, followed by PDFs from the user's device. */
export const askMerge = (own: File[] = []) => {
  wanted = own;
};

export function takeMerge(): { cropped: CroppedPdf[]; own: File[] } | null {
  const own = wanted;
  wanted = null;
  return own && { cropped: list, own };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useCropped = () =>
  useSyncExternalStore(
    subscribe,
    () => list,
    () => NONE,
  );
