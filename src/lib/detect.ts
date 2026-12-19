/**
 * Finds the shipping label on a page from what is printed on it, so it keeps
 * working when a marketplace changes its layout. Pure functions, no browser APIs.
 */

/** Fractions of the page as it is displayed, measured from the top left. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextPiece {
  text: string;
  x: number;
  /** Top edge, in the same pixels as the ink map. */
  top: number;
  height: number;
}

/** 1 where the page is printed, 0 where it is blank. */
export interface InkMap {
  data: Uint8Array;
  width: number;
  height: number;
}

export type Detection = { kind: 'label'; box: Box } | { kind: 'invoice' } | { kind: 'blank' };

const INVOICE_TITLE = /tax\s*invoice|bill\s*of\s*supply|cash\s*memo|retail\s*invoice/i;
const FULL_PAGE: Box = { x: 0, y: 0, width: 1, height: 1 };

export function inkFromPixels(rgba: Uint8ClampedArray, width: number, height: number): InkMap {
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++) {
    const p = i * 4;
    if (rgba[p] * 0.3 + rgba[p + 1] * 0.59 + rgba[p + 2] * 0.11 < 215) data[i] = 1;
  }
  return { data, width, height };
}

/** PDFs often split a title into several pieces, so pieces on one line are joined first. */
export function invoiceTitleTop(pieces: TextPiece[]): number | null {
  const lines: { top: number; height: number; pieces: TextPiece[] }[] = [];
  for (const piece of [...pieces].sort((a, b) => a.top - b.top)) {
    if (!piece.text.trim()) continue;
    const line = lines.find((l) => Math.abs(l.top - piece.top) < Math.max(2, l.height * 0.5));
    if (line) line.pieces.push(piece);
    else lines.push({ top: piece.top, height: piece.height, pieces: [piece] });
  }
  for (const line of lines) {
    const text = line.pieces
      .sort((a, b) => a.x - b.x)
      .map((p) => p.text)
      .join(' ');
    if (INVOICE_TITLE.test(text)) return line.top;
  }
  return null;
}

function rowHasInk(ink: InkMap, y: number): boolean {
  const start = y * ink.width;
  return ink.data.subarray(start, start + ink.width).includes(1);
}

/** The invoice may start above its title (a logo or a cut line), so go up to the nearest blank gap. */
function labelBottom(ink: InkMap, titleTop: number): number {
  const top = Math.max(0, Math.min(ink.height, Math.floor(titleTop) - 1));
  const limit = Math.max(0, top - Math.round(ink.height * 0.06));
  let bottom = top;
  for (let y = top - 1, blank = 0; y >= limit; y--) {
    blank = rowHasInk(ink, y) ? 0 : blank + 1;
    if (blank >= 2) {
      bottom = y;
      break;
    }
  }
  // Drop a thin cut line that stands on its own above the invoice.
  let last = bottom - 1;
  while (last > 0 && !rowHasInk(ink, last)) last--;
  let first = last;
  while (first > 0 && rowHasInk(ink, first)) first--;
  const isCutLine = last - first <= 3 && first > 2 && !rowHasInk(ink, first - 1);
  return isCutLine ? first : bottom;
}

/** Smallest box around everything printed between two rows, with a little air. */
export function inkBounds(ink: InkMap, fromRow: number, toRow: number): Box | null {
  let left = ink.width;
  let right = -1;
  let top = -1;
  let bottom = -1;
  for (let y = Math.max(0, fromRow); y < Math.min(ink.height, toRow); y++) {
    const start = y * ink.width;
    for (let x = 0; x < ink.width; x++) {
      if (!ink.data[start + x]) continue;
      if (top < 0) top = y;
      bottom = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
  }
  if (right - left < 8 || bottom - top < 8) return null;
  const air = 2;
  const x0 = Math.max(0, left - air);
  const y0 = Math.max(0, top - air);
  const x1 = Math.min(ink.width, right + 1 + air);
  const y1 = Math.min(Math.min(ink.height, toRow), bottom + 1 + air);
  return {
    x: x0 / ink.width,
    y: y0 / ink.height,
    width: (x1 - x0) / ink.width,
    height: (y1 - y0) / ink.height,
  };
}

/**
 * @param isSheet true for A4 or Letter pages, false for pages that are already label-sized
 */
export function detectLabel(ink: InkMap, pieces: TextPiece[], isSheet: boolean, removeInvoice: boolean): Detection {
  const all = inkBounds(ink, 0, ink.height);
  if (!all) return { kind: 'blank' };
  if (!removeInvoice) return { kind: 'label', box: all };

  const titleTop = invoiceTitleTop(pieces);
  if (titleTop !== null) {
    const label = inkBounds(ink, 0, labelBottom(ink, titleTop));
    // Amazon puts the invoice on a page of its own: little more than a logo stands above the title.
    if (!label || label.height < 0.15) return { kind: 'invoice' };
    return { kind: 'label', box: label };
  }

  // No readable text, so this may be a scan: marketplaces print the label on the top half.
  const hasText = pieces.some((p) => p.text.trim());
  if (isSheet && !hasText && all.y + all.height > 0.6) {
    const half = inkBounds(ink, 0, Math.round(ink.height * 0.5));
    if (half) return { kind: 'label', box: half };
  }
  return { kind: 'label', box: all ?? FULL_PAGE };
}
