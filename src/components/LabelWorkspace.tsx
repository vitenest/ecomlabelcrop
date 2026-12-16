import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FilePlus2,
  Layers,
  Loader2,
  RotateCw,
  Scissors,
  Sparkles,
  Trash2,
  UploadCloud,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PlatformIcon } from './PlatformIcon';
import {
  PLATFORMS,
  getPlatformLabel,
  type NormalizedCrop,
  type PlatformId,
  type PresetId,
} from '../lib/platforms';
import {
  generateCroppedPdf,
  inspectPdfFile,
  mergePdfFiles,
  renderPdfPageToCanvas,
  resolveCropBox,
  type LoadedPdfFile,
  type MergePdfItem,
} from '../lib/labelEngine';

interface LabelWorkspaceProps {
  selectedPlatform: PlatformId;
  onPlatformChange: (platform: PlatformId) => void;
}

export function LabelWorkspace({
  selectedPlatform,
  onPlatformChange,
}: LabelWorkspaceProps) {
  const platform = selectedPlatform;
  const setPlatform = onPlatformChange;
  const [mode, setMode] = useState<'crop' | 'merge'>('crop');
  const [mergeQueue, setMergeQueue] = useState<MergePdfItem[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [preset, setPreset] = useState<PresetId>('thermal-4x6');
  const [removeInvoice, setRemoveInvoice] = useState<boolean>(true);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [padding, setPadding] = useState<number>(4);
  const [customCrop, setCustomCrop] = useState<NormalizedCrop>({
    x: 0.05,
    y: 0.05,
    width: 0.9,
    height: 0.45,
  });

  const [files, setFiles] = useState<LoadedPdfFile[]>([]);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [activePage, setActivePage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeFile = files[activeFileIdx] ?? null;
  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);

  // Render active page to canvas whenever file, page, or zoom changes
  useEffect(() => {
    if (!activeFile || !canvasRef.current) return;
    let cancelled = false;
    renderPdfPageToCanvas(activeFile.bytes, activePage, canvasRef.current, 1.4 * zoom).catch(
      () => {
        if (!cancelled) setErrorMsg('Could not render PDF preview.');
      }
    );
    return () => {
      cancelled = true;
    };
  }, [activeFile, activePage, zoom]);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setIsLoadingFiles(true);
    try {
      const pdfFiles = Array.from(fileList).filter(
        (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
      );
      if (pdfFiles.length === 0) {
        setErrorMsg('Please select valid PDF files.');
        return;
      }
      const loaded = await Promise.all(pdfFiles.map(inspectPdfFile));
      setFiles((prev) => [...prev, ...loaded]);
      setActiveFileIdx(0);
      setActivePage(1);
    } catch {
      setErrorMsg('Failed to read one or more PDF files. Please ensure they are not password-protected.');
    } finally {
      setIsLoadingFiles(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    void handleFiles(e.target.files);
    e.target.value = '';
  }

  function handleRotate() {
    setRotation((prev) => ((prev + 90) % 360) as 0 | 90 | 180 | 270);
  }

  function handleReset() {
    setFiles([]);
    setActiveFileIdx(0);
    setActivePage(1);
    setZoom(1);
    setRotation(0);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleMergeFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    const pdfs = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      setErrorMsg('Please select valid PDF files to merge.');
      return;
    }
    setMergeQueue((prev) => [...prev, ...pdfs.map((file) => ({ file, rotation: 0 as const }))]);
  }

  function rotateMergeItem(idx: number) {
    setMergeQueue((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, rotation: ((item.rotation + 90) % 360) as 0 | 90 | 180 | 270 } : item
      )
    );
  }

  function removeMergeItem(idx: number) {
    setMergeQueue((prev) => prev.filter((_, i) => i !== idx));
    setErrorMsg(null);
  }

  function moveMergeItem(idx: number, dir: -1 | 1) {
    setMergeQueue((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function handleMergeDownload() {
    if (mergeQueue.length === 0) return;
    setIsMerging(true);
    setErrorMsg(null);
    try {
      const pdfBytes = await mergePdfFiles(mergeQueue);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecomlabel-merged-${mergeQueue.length}-files.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg('Failed to merge one or more PDF files. Please ensure they are not password-protected.');
    } finally {
      setIsMerging(false);
    }
  }

  async function handleDownload() {
    if (files.length === 0) return;
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const pdfBytes = await generateCroppedPdf(files, {
        platform,
        preset,
        removeInvoice,
        rotation,
        padding,
        customCrop,
      });
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vitenest-cropped-labels-${preset}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg('Failed to generate cropped PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }

  const activeCrop = activeFile
    ? resolveCropBox(platform, activeFile.detectedPlatform, removeInvoice, customCrop)
    : null;

  return (
    <section className="mx-auto max-w-[1040px] px-4 sm:px-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm backdrop-blur-sm transition-colors sm:p-6 dark:border-slate-800 dark:bg-slate-900/90">
        {/* Workspace Mode Switcher */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setMode('crop');
                setErrorMsg(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                mode === 'crop'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Scissors className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Crop Labels
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('merge');
                setErrorMsg(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                mode === 'merge'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Merge PDFs
            </button>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'crop'
              ? 'Auto-crop 4x6" Thermal & A4 (2-in-1 / 4-in-1)'
              : 'Rotate & combine multiple PDFs in one click'}
          </span>
        </div>

        {mode === 'merge' ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/80 p-8 text-center transition-all hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Layers className="h-6 w-6" />
              </div>
              <p className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                Add PDFs to Merge &amp; Rotate
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Rotate individual PDFs 90°/180°/270° and reorder them before merging
              </p>
              <label className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-indigo-700">
                Select PDF Files
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleMergeFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {mergeQueue.length > 0 && (
              <div className="space-y-2.5">
                {mergeQueue.map((item, idx) => (
                  <div
                    key={`${item.file.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {item.file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {(item.file.size / 1024).toFixed(1)} KB • Rotation: {item.rotation}°
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => rotateMergeItem(idx)}
                        title="Rotate 90°"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        Rotate
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveMergeItem(idx, -1)}
                        aria-label="Move up"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === mergeQueue.length - 1}
                        onClick={() => moveMergeItem(idx, 1)}
                        aria-label="Move down"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMergeItem(idx)}
                        aria-label="Remove PDF"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={isMerging}
                    onClick={() => void handleMergeDownload()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
                  >
                    {isMerging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    {isMerging ? 'Merging PDFs...' : `Merge & Download (${mergeQueue.length} PDFs)`}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
        {/* Step 1: Platform Selector */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Select E-commerce Platform
            </span>
            {activeFile && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {files.length} {files.length === 1 ? 'file' : 'files'} • {totalPages}{' '}
                {totalPages === 1 ? 'page' : 'pages'}
              </span>
            )}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            {PLATFORMS.map((p) => {
              const isActive = platform === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlatform(p.id)}
                  className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? 'border-2 border-blue-600 bg-blue-50 text-blue-700 shadow-xs dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <PlatformIcon platformId={p.id} className="h-5 w-5 shrink-0" />
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Preset Bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Output:
            </span>
            {(
              [
                { id: 'thermal-4x6', label: 'Thermal (4x6")' },
                { id: 'a4-4up', label: 'A4 (4 in 1)' },
                { id: 'a4-2up', label: 'A4 (2 in 1)' },
              ] as const
            ).map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  className={`min-h-[44px] cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-[#E5E7EB] bg-[#FAFAFC] text-[#111827] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-start rounded-lg border border-[#E5E7EB] bg-[#FAFAFC] px-3 py-2 sm:self-auto">
            <input
              type="checkbox"
              checked={removeInvoice}
              onChange={(e) => setRemoveInvoice(e.target.checked)}
              className="h-4 w-4 accent-[#2563EB]"
            />
            <span className="text-xs font-semibold text-[#111827] sm:text-sm">
              Remove Invoice / Keep Only Label
            </span>
          </label>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7] px-4 py-3 text-sm font-medium text-[#92400E]">
            {errorMsg}
          </div>
        )}

        {/* Step 3: DropZone OR Split Preview & ActionSidebar */}
        {!activeFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`mt-5 flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/40'
                : 'border-slate-300 bg-slate-50/80 hover:border-blue-400 hover:bg-slate-100/80 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60 dark:hover:bg-slate-900'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              onChange={handleFileInput}
              className="hidden"
            />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-xs dark:bg-blue-950/70 dark:text-blue-400">
              {isLoadingFiles ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : (
                <UploadCloud className="h-7 w-7" />
              )}
            </div>
            <p className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {isLoadingFiles
                ? 'Reading your PDF labels...'
                : 'Drop your shipping label PDFs here'}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Supports single or bulk multi-page PDFs • 100% private in your browser
            </p>
            <span className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-indigo-700">
              Select PDF Files
            </span>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* Left/Center (65% -> 8 cols): Live Canvas Preview */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-b-0 border-[#E5E7EB] bg-[#FAFAFC] px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activePage <= 1}
                    onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-2 text-xs font-semibold text-[#111827]">
                    Page {activePage} of {activeFile.pageCount}
                  </span>
                  <button
                    type="button"
                    disabled={activePage >= activeFile.pageCount}
                    onClick={() =>
                      setActivePage((p) => Math.min(activeFile.pageCount, p + 1))
                    }
                    aria-label="Next page"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827] disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
                    aria-label="Zoom out"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827]"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center text-xs font-semibold text-[#6B7280]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}
                    aria-label="Zoom in"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827]"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex max-h-[520px] items-start justify-center overflow-auto rounded-b-xl border border-[#E5E7EB] bg-[#F3F4F6] p-4">
                <div className="relative inline-block shadow-sm">
                  <canvas ref={canvasRef} className="block max-w-full rounded bg-white" />
                  {activeCrop && (
                    <div
                      style={{
                        left: `${activeCrop.x * 100}%`,
                        top: `${activeCrop.y * 100}%`,
                        width: `${activeCrop.width * 100}%`,
                        height: `${activeCrop.height * 100}%`,
                      }}
                      className="pointer-events-none absolute border-2 border-[#2563EB] bg-[#2563EB]/10"
                    >
                      <span className="absolute -top-5 left-0 rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Crop Area
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Manual crop controls when Custom is selected */}
              {platform === 'custom' && (
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] p-3 sm:grid-cols-4">
                  {(
                    [
                      { key: 'x', label: 'Left %' },
                      { key: 'y', label: 'Top %' },
                      { key: 'width', label: 'Width %' },
                      { key: 'height', label: 'Height %' },
                    ] as const
                  ).map((field) => (
                    <label key={field.key} className="block text-xs font-medium text-[#6B7280]">
                      {field.label}: {Math.round(customCrop[field.key] * 100)}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(customCrop[field.key] * 100)}
                        onChange={(e) => {
                          const val = Number(e.target.value) / 100;
                          setCustomCrop((prev) => ({ ...prev, [field.key]: val }));
                        }}
                        className="mt-1 w-full accent-[#2563EB]"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Right (35% -> 4 cols): ActionSidebar */}
            <aside className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] p-4 lg:col-span-4">
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    Detected Platform
                  </span>
                  <div className="mt-1.5 inline-flex w-full items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#111827]">
                    <Sparkles className="h-4 w-4 text-[#2563EB]" />
                    {platform === 'auto'
                      ? `${getPlatformLabel(activeFile.detectedPlatform)} (Auto)`
                      : getPlatformLabel(platform)}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    Orientation
                  </span>
                  <button
                    type="button"
                    onClick={handleRotate}
                    className="mt-1.5 flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#F3F4F6]"
                  >
                    <span className="flex items-center gap-2">
                      <RotateCw className="h-4 w-4 text-[#6B7280]" />
                      Rotate 90°
                    </span>
                    <span className="text-xs font-semibold text-[#6B7280]">{rotation}°</span>
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      Margin Padding
                    </span>
                    <span className="text-xs font-semibold text-[#111827]">{padding}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={padding}
                    onChange={(e) => setPadding(Number(e.target.value))}
                    className="mt-2 w-full accent-[#2563EB]"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isGenerating}
                  className="hidden h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-95 disabled:opacity-60 lg:flex"
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {isGenerating ? 'Cropping PDF...' : 'Download Cropped PDF'}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#111827] hover:bg-[#F3F4F6]"
                >
                  <FilePlus2 className="h-4 w-4 text-[#6B7280]" />
                  Crop Another File
                </button>
              </div>
            </aside>
          </div>
        )}
          </>
        )}
      </div>

      {/* Mobile sticky bottom download CTA */}
      {activeFile && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E7EB] bg-white/95 p-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isGenerating}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white shadow-sm disabled:opacity-60"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Scissors className="h-4 w-4" />
            )}
            {isGenerating ? 'Cropping PDF...' : 'Download Cropped PDF'}
          </button>
        </div>
      )}
    </section>
  );
}
