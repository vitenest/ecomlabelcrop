/** Reading, cropping and merging PDFs. Loaded on demand, because the PDF libraries are large. */
import { PDFDocument, degrees, type PDFEmbeddedPage, type PDFImage, type PDFPage } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
// "?worker" builds a .js file. Servers often send .mjs with a type that browsers refuse to run.
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker';
import { detectLabel, inkFromPixels, type Box, type Detection, type InkMap, type TextPiece } from './detect';
import { detectPlatform, type MarketplaceId, type PresetId } from './platforms';

// Passed to every document, because closing a document also closes a worker it was not given.
const worker = new pdfjs.PDFWorker({ port: new PdfWorker() as unknown as null });

export type Rotation = 0 | 90 | 180 | 270;

interface PageScan {
  withoutInvoice: Detection;
  withInvoice: Detection;
}

export interface LabelFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  doc: pdfjs.PDFDocumentProxy;
  pages: PageScan[];
  platform: MarketplaceId | null;
}

export interface CropOptions {
  preset: PresetId;
  removeInvoice: boolean;
  rotation: Rotation;
  /** Blank edge around each label, in points. */
  margin: number;
  /** Set when the user draws the crop area. It then applies to every page. */
  manualBox: Box | null;
}

export interface LabelRef {
  file: LabelFile;
  /** Counted from 1. */
  page: number;
  box: Box;
}

const THERMAL = { width: 288, height: 432 }; // 4 x 6 inches
const A4 = { width: 595.28, height: 841.89 };
const SCAN_SIZE = 900;

export function readableError(error: unknown, name: string): string {
  const kind = error instanceof Error ? error.name : '';
  if (kind === 'PasswordException') return `${name} is password-protected. Remove the password and try again.`;
  return `${name} could not be read. It may be damaged or not a PDF.`;
}

function newCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('This browser cannot draw PDF pages');
  return { canvas, context };
}

async function scanPage(page: pdfjs.PDFPageProxy): Promise<{ scan: PageScan; text: string }> {
  const size = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: SCAN_SIZE / Math.max(size.width, size.height) });
  const { canvas, context } = newCanvas(viewport.width, viewport.height);
  await page.render({ canvas, canvasContext: context, viewport }).promise;
  const ink: InkMap = inkFromPixels(
    context.getImageData(0, 0, canvas.width, canvas.height).data,
    canvas.width,
    canvas.height
  );
  canvas.width = 0; // frees the memory at once; long PDFs need it

  const pieces: TextPiece[] = [];
  for (const item of (await page.getTextContent()).items) {
    if (!('str' in item)) continue;
    const [x, baseline] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]) as number[];
    const height = (item.height || 8) * viewport.scale;
    pieces.push({ text: item.str, x, top: baseline - height, height });
  }
  page.cleanup();

  const isSheet = Math.max(size.width, size.height) > 700;
  return {
    scan: {
      withoutInvoice: detectLabel(ink, pieces, isSheet, true),
      withInvoice: detectLabel(ink, pieces, isSheet, false),
    },
    text: pieces.map((p) => p.text).join(' '),
  };
}

export async function openLabelFile(
  file: File,
  onPage?: (done: number, total: number) => void
): Promise<LabelFile> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  // pdf.js hands its copy to the worker, which empties it here.
  const doc = await pdfjs.getDocument({ data: bytes.slice(), worker }).promise;
  const pages: PageScan[] = [];
  let platform: MarketplaceId | null = null;
  for (let n = 1; n <= doc.numPages; n++) {
    const { scan, text } = await scanPage(await doc.getPage(n));
    pages.push(scan);
    platform ??= detectPlatform(text);
    onPage?.(n, doc.numPages);
  }
  return { id: crypto.randomUUID(), name: file.name, bytes, doc, pages, platform };
}

/** The crop area of one page, or the reason why it is left out. */
export function cropFor(file: LabelFile, page: number, options: CropOptions): Detection {
  const scan = file.pages[page - 1];
  if (options.manualBox) {
    return scan.withInvoice.kind === 'blank' ? scan.withInvoice : { kind: 'label', box: options.manualBox };
  }
  return options.removeInvoice ? scan.withoutInvoice : scan.withInvoice;
}

export function listLabels(files: LabelFile[], options: CropOptions): LabelRef[] {
  return files.flatMap((file) =>
    file.pages.flatMap((_, i) => {
      const crop = cropFor(file, i + 1, options);
      return crop.kind === 'label' ? [{ file, page: i + 1, box: crop.box }] : [];
    })
  );
}

interface Piece {
  content: PDFEmbeddedPage | PDFImage;
  /** Size before turning. */
  width: number;
  height: number;
  /** Clockwise turn that makes it upright, from the page's own rotation. */
  turn: number;
}

/** For PDFs that can be shown but not edited, such as encrypted ones: a 300 dpi picture of the label. */
async function pictureOf(out: PDFDocument, label: LabelRef): Promise<Piece> {
  const page = await label.file.doc.getPage(label.page);
  const size = page.getViewport({ scale: 1 });
  const scale = 300 / 72;
  const width = label.box.width * size.width;
  const height = label.box.height * size.height;
  const viewport = page.getViewport({
    scale,
    offsetX: -label.box.x * size.width * scale,
    offsetY: -label.box.y * size.height * scale,
  });
  const { canvas, context } = newCanvas(width * scale, height * scale);
  await page.render({ canvas, canvasContext: context, viewport }).promise;
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  canvas.width = 0;
  if (!blob) throw new Error('Could not draw the label');
  return { content: await out.embedPng(await blob.arrayBuffer()), width, height, turn: 0 };
}

const sources = new WeakMap<LabelFile, Promise<PDFDocument>>();

function sourceOf(file: LabelFile): Promise<PDFDocument> {
  const known = sources.get(file);
  if (known) return known;
  const source = PDFDocument.load(file.bytes);
  sources.set(file, source);
  return source;
}

async function cutOut(out: PDFDocument, labels: LabelRef[]): Promise<Piece[]> {
  const pieces: Piece[] = [];
  for (const file of new Set(labels.map((l) => l.file))) {
    const own = labels.filter((l) => l.file === file);
    try {
      const source = await sourceOf(file);
      const sourcePages: PDFPage[] = [];
      const boxes = [];
      const turns: number[] = [];
      for (const { page: number, box } of own) {
        // pdf.js knows the page's rotation and offset, so it converts the displayed box to PDF points.
        const page = await file.doc.getPage(number);
        const view = page.getViewport({ scale: 1 });
        const [x0, y0] = view.convertToPdfPoint(box.x * view.width, box.y * view.height);
        const [x1, y1] = view.convertToPdfPoint((box.x + box.width) * view.width, (box.y + box.height) * view.height);
        sourcePages.push(source.getPage(number - 1));
        boxes.push({
          left: Math.min(x0, x1),
          right: Math.max(x0, x1),
          bottom: Math.min(y0, y1),
          top: Math.max(y0, y1),
        });
        turns.push(page.rotate);
      }
      // All pages of a file together, so shared fonts and logos are stored once.
      const embedded = await out.embedPages(sourcePages, boxes);
      embedded.forEach((content, i) =>
        pieces.push({ content, width: content.width, height: content.height, turn: turns[i] })
      );
    } catch {
      for (const label of own) pieces.push(await pictureOf(out, label));
    }
  }
  return pieces;
}

/** Draws a piece as large as fits in the middle of a cell. */
function place(sheet: PDFPage, piece: Piece, cell: Box, options: CropOptions) {
  const availableW = cell.width - options.margin * 2;
  const availableH = cell.height - options.margin * 2;
  const scaleAt = (turn: number) => {
    const sideways = turn % 180 !== 0;
    return Math.min(
      availableW / (sideways ? piece.height : piece.width),
      availableH / (sideways ? piece.width : piece.height)
    );
  };
  // Wide labels are turned when that prints them clearly larger.
  const upright = piece.turn % 360;
  const fitted = scaleAt(upright + 90) > scaleAt(upright) * 1.15 ? upright + 90 : upright;
  const turn = (fitted + options.rotation) % 360;
  const scale = scaleAt(turn);
  const width = piece.width * scale;
  const height = piece.height * scale;

  // pdf-lib turns counter-clockwise around the bottom left corner. Put the turned middle in the cell's middle.
  const angle = (360 - turn) % 360;
  const radians = (angle * Math.PI) / 180;
  const cos = Math.round(Math.cos(radians));
  const sin = Math.round(Math.sin(radians));
  const position = {
    x: cell.x + cell.width / 2 - (cos * width - sin * height) / 2,
    y: cell.y + cell.height / 2 - (sin * width + cos * height) / 2,
    width,
    height,
    rotate: degrees(angle),
  };
  if ('embedder' in piece.content && 'scaleToFit' in piece.content) sheet.drawImage(piece.content as PDFImage, position);
  else sheet.drawPage(piece.content as PDFEmbeddedPage, position);
}

export async function buildLabelPdf(labels: LabelRef[], options: CropOptions): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const pieces = await cutOut(out, labels);

  if (options.preset === 'thermal-4x6') {
    for (const piece of pieces) {
      place(out.addPage([THERMAL.width, THERMAL.height]), piece, { x: 0, y: 0, ...THERMAL }, options);
    }
    return out.save();
  }

  const four = options.preset === 'a4-4up';
  const perSheet = four ? 4 : 2;
  for (let start = 0; start < pieces.length; start += perSheet) {
    const batch = pieces.slice(start, start + perSheet);
    // Two tall labels fit best side by side on a sheet turned to landscape, two wide ones below each other.
    const [first] = batch;
    const tall = first.turn % 180 === 0 ? first.height > first.width : first.width > first.height;
    const landscape = !four && tall;
    const width = landscape ? A4.height : A4.width;
    const height = landscape ? A4.width : A4.height;
    const columns = four || landscape ? 2 : 1;
    const rows = perSheet / columns;
    const sheet = out.addPage([width, height]);
    batch.forEach((piece, i) => {
      const cell = { width: width / columns, height: height / rows };
      place(
        sheet,
        piece,
        { ...cell, x: (i % columns) * cell.width, y: height - (Math.floor(i / columns) + 1) * cell.height },
        options
      );
    });
  }
  return out.save();
}

/** Draws a page to fit a width. Returns a function that stops it; a canvas allows one drawing at a time. */
export function drawPage(
  doc: pdfjs.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  cssWidth: number
): { done: Promise<void>; cancel: () => void } {
  let task: pdfjs.RenderTask | undefined;
  let cancelled = false;
  const done = (async () => {
    const page = await doc.getPage(pageNumber);
    const scale = (cssWidth * Math.min(window.devicePixelRatio || 1, 2)) / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    // Drawn aside first, so the old page stays visible until the new one is ready.
    const { canvas: buffer, context } = newCanvas(viewport.width, viewport.height);
    if (cancelled) return;
    task = page.render({ canvas: buffer, canvasContext: context, viewport });
    await task.promise;
    if (cancelled) return;
    canvas.width = buffer.width;
    canvas.height = buffer.height;
    canvas.getContext('2d')?.drawImage(buffer, 0, 0);
  })().catch((error) => {
    if (!cancelled) throw error;
  });
  return {
    done,
    cancel: () => {
      cancelled = true;
      task?.cancel();
    },
  };
}

/** Draws the first page of a finished PDF, unless a newer one is wanted by then. */
export async function drawPdf(
  bytes: Uint8Array,
  canvas: HTMLCanvasElement,
  cssWidth: number,
  signal: AbortSignal
) {
  const doc = await pdfjs.getDocument({ data: bytes, worker }).promise;
  try {
    const drawing = drawPage(doc, 1, canvas, cssWidth);
    signal.addEventListener('abort', drawing.cancel);
    if (signal.aborted) drawing.cancel();
    await drawing.done;
  } finally {
    await doc.loadingTask.destroy();
  }
}

export interface MergeItem {
  id: string;
  file: File;
  rotation: Rotation;
}

/** Throws an Error with a message for the user. */
export async function mergePdfs(items: MergeItem[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const item of items) {
    let source: PDFDocument;
    try {
      source = await PDFDocument.load(await item.file.arrayBuffer());
    } catch (error) {
      const locked = /encrypted/i.test(String(error));
      throw new Error(
        locked
          ? `${item.file.name} is protected and cannot be merged. Save an unprotected copy first.`
          : `${item.file.name} could not be read. It may be damaged or not a PDF.`
      );
    }
    for (const page of await merged.copyPages(source, source.getPageIndices())) {
      page.setRotation(degrees((page.getRotation().angle + item.rotation) % 360));
      merged.addPage(page);
    }
  }
  return merged.save();
}

export function closeFile(file: LabelFile) {
  void file.doc.loadingTask.destroy();
}

export function savePdf(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers still read the address after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
