import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  PLATFORMS,
  detectPlatformFromText,
  type NormalizedCrop,
  type PlatformId,
  type PresetId,
} from './platforms';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export interface LoadedPdfFile {
  id: string;
  name: string;
  bytes: ArrayBuffer;
  pageCount: number;
  detectedPlatform: Exclude<PlatformId, 'auto' | 'custom'>;
}

export interface CropOptions {
  platform: PlatformId;
  preset: PresetId;
  removeInvoice: boolean;
  rotation: 0 | 90 | 180 | 270;
  padding: number; // 0..10
  customCrop: NormalizedCrop;
}

const THERMAL_4X6 = { width: 288, height: 432 }; // 4x6 inches in points (72 dpi)
const A4_SIZE = { width: 595.28, height: 841.89 };

export async function inspectPdfFile(file: File): Promise<LoadedPdfFile> {
  const bytes = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice(0) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  let detectedPlatform: Exclude<PlatformId, 'auto' | 'custom'> = 'flipkart';
  try {
    const page1 = await pdf.getPage(1);
    const textContent = await page1.getTextContent();
    const combined = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    detectedPlatform = detectPlatformFromText(combined);
  } catch {
    // Fallback to flipkart if text extraction fails on scanned PDFs
  }

  return {
    id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
    name: file.name,
    bytes,
    pageCount,
    detectedPlatform,
  };
}

export async function renderPdfPageToCanvas(
  bytes: ArrayBuffer,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.5
): Promise<{ width: number; height: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice(0) });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  return { width: viewport.width, height: viewport.height };
}

export function resolveCropBox(
  platform: PlatformId,
  detectedPlatform: Exclude<PlatformId, 'auto' | 'custom'>,
  removeInvoice: boolean,
  customCrop: NormalizedCrop
): NormalizedCrop {
  if (platform === 'custom') {
    return customCrop;
  }
  const effectiveId = platform === 'auto' ? detectedPlatform : platform;
  const config = PLATFORMS.find((p) => p.id === effectiveId) ?? PLATFORMS[0];
  return removeInvoice ? config.labelOnlyCrop : config.withInvoiceCrop;
}

export async function generateCroppedPdf(
  files: LoadedPdfFile[],
  options: CropOptions
): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();

  // Collect all embedded cropped pages first
  const croppedPages: Array<{
    embedded: Awaited<ReturnType<PDFDocument['embedPage']>>;
    cropW: number;
    cropH: number;
  }> = [];

  for (const file of files) {
    const srcDoc = await PDFDocument.load(file.bytes);
    const crop = resolveCropBox(
      options.platform,
      file.detectedPlatform,
      options.removeInvoice,
      options.customCrop
    );

    for (const srcPage of srcDoc.getPages()) {
      const { width, height } = srcPage.getSize();
      const left = Math.max(0, crop.x * width);
      const cropW = Math.max(10, Math.min(width - left, crop.width * width));
      const cropH = Math.max(10, Math.min(height, crop.height * height));
      // PDF coordinates start at bottom-left
      const bottom = Math.max(0, height - (crop.y * height + cropH));

      const embedded = await outDoc.embedPage(srcPage, {
        left,
        bottom,
        right: left + cropW,
        top: bottom + cropH,
      });

      croppedPages.push({ embedded, cropW, cropH });
    }
  }

  const pad = options.padding;

  if (options.preset === 'thermal-4x6') {
    for (const item of croppedPages) {
      const page = outDoc.addPage([THERMAL_4X6.width, THERMAL_4X6.height]);
      const availW = THERMAL_4X6.width - pad * 2;
      const availH = THERMAL_4X6.height - pad * 2;
      const isRotated = options.rotation === 90 || options.rotation === 270;
      const srcW = isRotated ? item.cropH : item.cropW;
      const srcH = isRotated ? item.cropW : item.cropH;
      const scale = Math.min(availW / srcW, availH / srcH);

      const drawW = item.cropW * scale;
      const drawH = item.cropH * scale;
      const cx = THERMAL_4X6.width / 2;
      const cy = THERMAL_4X6.height / 2;

      page.drawPage(item.embedded, {
        x: cx - (isRotated ? drawH / 2 : drawW / 2) + (options.rotation === 90 ? drawH : 0),
        y: cy - (isRotated ? drawW / 2 : drawH / 2) + (options.rotation === 270 ? drawW : 0),
        width: drawW,
        height: drawH,
        rotate: degrees(options.rotation),
      });
    }
  } else {
    const cols = options.preset === 'a4-4up' ? 2 : 1;
    const rows = 2;
    const perPage = cols * rows;
    const cellW = A4_SIZE.width / cols;
    const cellH = A4_SIZE.height / rows;

    for (let i = 0; i < croppedPages.length; i += perPage) {
      const sheet = outDoc.addPage([A4_SIZE.width, A4_SIZE.height]);
      const batch = croppedPages.slice(i, i + perPage);

      batch.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cellX = col * cellW;
        const cellY = A4_SIZE.height - (row + 1) * cellH;

        const availW = cellW - pad * 2;
        const availH = cellH - pad * 2;
        const isRotated = options.rotation === 90 || options.rotation === 270;
        const srcW = isRotated ? item.cropH : item.cropW;
        const srcH = isRotated ? item.cropW : item.cropH;
        const scale = Math.min(availW / srcW, availH / srcH);

        const drawW = item.cropW * scale;
        const drawH = item.cropH * scale;
        const cx = cellX + cellW / 2;
        const cy = cellY + cellH / 2;

        sheet.drawPage(item.embedded, {
          x: cx - (isRotated ? drawH / 2 : drawW / 2) + (options.rotation === 90 ? drawH : 0),
          y: cy - (isRotated ? drawW / 2 : drawH / 2) + (options.rotation === 270 ? drawW : 0),
          width: drawW,
          height: drawH,
          rotate: degrees(options.rotation),
        });
      });
    }
  }

  return outDoc.save();
}


export interface MergePdfItem {
  file: File;
  rotation: 0 | 90 | 180 | 270;
}

/**
 * Merge multiple PDF files into a single PDF, applying per-file rotation before merging.
 */
export async function mergePdfFiles(items: MergePdfItem[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const item of items) {
    const bytes = await item.file.arrayBuffer();
    const srcPdf = await PDFDocument.load(bytes);
    const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());

    for (const page of copiedPages) {
      if (item.rotation !== 0) {
        const existingAngle = page.getRotation().angle;
        page.setRotation(degrees((existingAngle + item.rotation) % 360));
      }
      mergedPdf.addPage(page);
    }
  }

  return mergedPdf.save();
}
