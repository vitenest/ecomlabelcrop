import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Crop, Download, FileText, Loader2, Plus, RotateCw, X } from 'lucide-react';
import { AdSpace, useDevice } from './AdSpace';
import { CropFrame } from './CropFrame';
import { CroppedList } from './CroppedList';
import { DownloadPanel, DownloadSheet, type DownloadJob } from './DownloadSheet';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import { MarketIcon } from './MarketIcon';
import { MergeOffer } from './MergeOffer';
import { PaperIcon } from './PaperIcon';
import { dropCropped, isDownloaded, markDownloaded, putCropped, useCropped } from '../lib/cropped';
import type { Box } from '../lib/detect';
import type { CropOptions, LabelFile, Rotation } from '../lib/pdf';
import { PLATFORM_LABELS, PRESETS, presetOf, type PlatformId, type PresetId } from '../lib/platforms';
import { scrollToElement } from '../lib/scroll';
import type { CropControls } from '../lib/webmcp';

type Engine = typeof import('../lib/pdf');
const loadEngine = () => import('../lib/pdf');

const START_BOX: Box = { x: 0.05, y: 0.05, width: 0.9, height: 0.45 };
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

interface CropperProps {
  platform: PlatformId;
  controls: RefObject<CropControls | null>;
  onAutomatic: () => void;
  onMerge: () => void;
  /** Files are open, so the tool needs the full width. */
  onOpen: (open: boolean) => void;
}

export function Cropper({ platform, controls, onAutomatic, onMerge, onOpen }: CropperProps) {
  const [engine, setEngine] = useState<Engine | null>(null);
  const [files, setFiles] = useState<LabelFile[]>([]);
  const [index, setIndex] = useState(0);
  const [preset, setPreset] = useState<PresetId>('thermal-4x6');
  const [removeInvoice, setRemoveInvoice] = useState(true);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [margin, setMargin] = useState(4);
  const [manualBox, setManualBox] = useState<Box | null>(null);
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState('');
  const [job, setJob] = useState<DownloadJob | null>(null);

  // Phones get a short way without previews: choose a size, crop, download.
  const isPhone = useDevice() === 'mobile';
  const cropped = useCropped();
  const result = useRef<HTMLElement>(null);
  const shownPlatform = useRef(platform);
  const pageCanvas = useRef<HTMLCanvasElement>(null);
  const printCanvas = useRef<HTMLCanvasElement>(null);

  const options = useMemo<CropOptions>(
    () => ({ preset, removeInvoice, rotation, margin, manualBox }),
    [preset, removeInvoice, rotation, margin, manualBox],
  );
  const pages = useMemo(() => files.flatMap((file) => file.pages.map((_, i) => ({ file, page: i + 1 }))), [files]);
  const labels = useMemo(() => engine?.listLabels(files, options) ?? [], [engine, files, options]);
  const active = pages.length ? pages[Math.min(index, pages.length - 1)] : null;
  const crop = engine && active ? engine.cropFor(active.file, active.page, options) : null;
  const printIndex = active ? labels.findIndex((l) => l.file === active.file && l.page === active.page) : -1;
  const leftOut = pages.length - labels.length;
  const preparing = !files.length && busy;

  // The custom page starts with a frame to drag, the others with the automatic crop.
  useEffect(() => {
    if (platform !== 'custom') return setManualBox(null);
    if (!files.length) return;
    const first = files[0].pages[0].withoutInvoice;
    setManualBox((box) => box ?? (first.kind === 'label' ? first.box : START_BOX));
  }, [platform, files]);

  // Choosing another marketplace starts afresh: what is downloaded leaves the tool and stays in the list below it.
  // Not when switching between automatic and custom, which crops the same labels in another way.
  useEffect(() => {
    const before = shownPlatform.current;
    shownPlatform.current = platform;
    if (before === platform || platform === 'custom' || (before === 'custom' && platform === 'auto')) return;
    files.filter((file) => isDownloaded(file.id)).forEach(removeFile);
  }, [platform]);

  useEffect(() => {
    setSaved('');
    setJob(null);
  }, [files, options]);

  /** Offers the open files on the merge page, cropped as they are here. */
  function listCropped() {
    if (!engine) return;
    for (const file of files) {
      const own = engine.listLabels([file], options);
      if (!own.length) {
        dropCropped(file.id);
        continue;
      }
      putCropped({
        id: file.id,
        name: file.name,
        size: file.bytes.length,
        platform: file.platform,
        labels: own.length,
        paper: presetOf(options.preset).label,
        data: () => engine.buildLabelPdf(own, options),
      });
    }
  }

  // On phones a file is listed once "Crop" is pressed.
  useEffect(() => {
    if (!isPhone) listCropped();
  }, [engine, files, options, isPhone]);

  useEffect(() => {
    const canvas = pageCanvas.current;
    if (!engine || !active || !canvas) return;
    let current = true;
    const drawing = engine.drawPage(active.file.doc, active.page, canvas, canvas.clientWidth || 400);
    drawing.done.catch(() => {
      if (current) setErrors([`Page ${active.page} of ${active.file.name} could not be shown.`]);
    });
    return () => {
      current = false;
      drawing.cancel();
    };
  }, [engine, active?.file, active?.page, isPhone]);

  useEffect(() => {
    const canvas = printCanvas.current;
    if (!engine || printIndex < 0 || !canvas) return;
    const { perSheet } = presetOf(options.preset);
    const start = Math.floor(printIndex / perSheet) * perSheet;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const bytes = await engine.buildLabelPdf(labels.slice(start, start + perSheet), options);
        if (!abort.signal.aborted) await engine.drawPdf(bytes, canvas, 320, abort.signal);
      } catch {
        if (!abort.signal.aborted) setErrors(['The print preview could not be made.']);
      }
    }, 100);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [engine, labels, options, printIndex, isPhone]);

  async function addFiles(chosen: File[]) {
    if (!chosen.length || busy) return;
    const pdfs = chosen.filter(isPdf);
    const problems = chosen.filter((file) => !isPdf(file)).map((file) => `${file.name} is not a PDF.`);
    setErrors([]);
    setBusy('Opening…');
    try {
      const loaded = await loadEngine();
      setEngine(loaded);
      const added: LabelFile[] = [];
      for (const file of pdfs) {
        try {
          const opened = await loaded.openLabelFile(file, (done, total) =>
            setBusy(`Finding labels: page ${done} of ${total}`),
          );
          if (platform !== 'auto' && platform !== 'custom') opened.platform ??= platform;
          added.push(opened);
        } catch (error) {
          problems.push(loaded.readableError(error, file.name));
        }
      }
      if (added.length) setFiles((before) => [...before, ...added]);
    } catch {
      problems.push('The PDF tools could not be loaded. Check your connection and try again.');
    }
    setErrors(problems);
    setBusy('');
  }

  function removeFile(file: LabelFile) {
    setFiles((before) => before.filter((f) => f !== file));
    setIndex(0);
    setErrors([]);
    if (isDownloaded(file.id)) return; // the merge page still needs it
    dropCropped(file.id);
    setTimeout(() => engine?.closeFile(file), 500); // after the previews have let go of it
  }

  const clear = () => files.forEach(removeFile);

  async function cropAnother(chosen: File[]) {
    if (chosen.some(isPdf)) {
      clear();
      scrollToElement(document.getElementById('upload'));
    }
    await addFiles(chosen);
  }

  function fileName() {
    const names = new Set(files.map((file) => file.platform));
    const [only] = names;
    return `${names.size === 1 && only ? `${only}-` : ''}labels-${preset}.pdf`;
  }

  /** Keeps the cropped PDFs in the list, also after the files are closed here. */
  function keepCropped() {
    listCropped();
    markDownloaded(new Set(labels.map((label) => label.file.id)));
  }

  /** Shown in a sheet, and on phones in the page. */
  function offerDownload() {
    if (!engine) return;
    keepCropped();
    setJob({
      what: count(labels.length, 'label'),
      fileName: fileName(),
      build: () => engine.buildLabelPdf(labels, options),
    });
  }

  /** For AI assistants: saves at once, without the sheet. */
  async function download(): Promise<number> {
    if (!engine || !labels.length || busy) return 0;
    setErrors([]);
    setBusy('Making your PDF…');
    try {
      const bytes = await engine.buildLabelPdf(labels, options);
      engine.savePdf(bytes, fileName());
      keepCropped();
      setSaved(`${count(labels.length, 'label')} saved. Print at 100% or "Actual size".`);
      return labels.length;
    } catch {
      setErrors(['The PDF could not be made. Try fewer files at once.']);
      return 0;
    } finally {
      setBusy('');
    }
  }

  useEffect(() => {
    controls.current = {
      status: () => ({
        files: files.map((file) => file.name),
        pages: pages.length,
        labels: labels.length,
        pagesLeftOut: leftOut,
        paper: preset,
        removeInvoice,
      }),
      set: (change) => {
        if (change.paper) setPreset(change.paper);
        if (change.removeInvoice !== undefined) setRemoveInvoice(change.removeInvoice);
      },
      download,
    };
    return () => {
      controls.current = null;
    };
  });

  const isOpen = Boolean(active);
  useEffect(() => {
    onOpen(isOpen);
    return () => onOpen(false);
  }, [isOpen, onOpen]);

  useEffect(() => {
    if (!isPhone || !isOpen) return;
    // After the "Crop label" button above has gone, which moves everything up.
    const timer = setTimeout(() => scrollToElement(document.getElementById('upload')), 50);
    return () => clearTimeout(timer);
  }, [isPhone, isOpen]);

  useEffect(() => {
    if (isPhone && job) scrollToElement(result.current);
  }, [isPhone, job]);

  const problems = errors.length > 0 && (
    <ul role="alert" className="mb-4 space-y-1 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );

  if (!active) {
    return (
      <DropArea onFiles={addFiles}>
        {problems}
        {/* Fetches the PDF tools when the user is about to need them. */}
        <div onPointerEnter={() => void loadEngine().catch(() => {})}>
          <EmptyState
            title={`Select your ${platform === 'auto' || platform === 'custom' ? '' : PLATFORM_LABELS[platform] + ' '}label PDF`}
            hint="The invoice is cut off and the labels come out ready for 4×6 thermal, A6 or A4 printing."
            action="Choose PDF file"
            busy={preparing || undefined}
            onFiles={addFiles}
          />
        </div>
        <CroppedList className="mx-auto mt-8 max-w-[45.5rem]" onMerge={onMerge} />
      </DropArea>
    );
  }

  const originalPage = (
    <section aria-label="Original page">
      <div className="mb-2 flex h-9 items-center justify-between gap-2 text-sm">
        <h2 className="font-semibold">Original</h2>
        <div className="-mr-2 flex items-center">
          <button
            type="button"
            className="btn-icon"
            aria-label="Previous page"
            disabled={index <= 0}
            onClick={() => setIndex(index - 1)}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-muted tabular-nums">
            {pages.indexOf(active) + 1} / {pages.length}
          </span>
          <button
            type="button"
            className="btn-icon"
            aria-label="Next page"
            disabled={index >= pages.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div className="rounded-xl bg-well p-4">
        <div className="relative mx-auto max-w-md">
          <canvas
            ref={pageCanvas}
            className="block w-full bg-white"
            aria-label={`Page ${active.page} of ${active.file.name}`}
            role="img"
          />
          {crop?.kind === 'label' && <CropFrame box={crop.box} onChange={manualBox ? setManualBox : undefined} />}
        </div>
      </div>
      <button
        type="button"
        className="btn-quiet mt-2"
        onClick={() => {
          if (!manualBox) setManualBox(crop?.kind === 'label' ? crop.box : START_BOX);
          else if (platform === 'custom') onAutomatic();
          else setManualBox(null);
        }}
      >
        <Crop className="size-4" />
        {manualBox ? 'Use automatic crop' : 'Adjust crop'}
      </button>
      {manualBox && <p className="text-sm text-muted">Drag the frame. It is used for every page.</p>}
    </section>
  );

  const paperChoice = <SizePicker preset={preset} onChange={setPreset} />;

  if (isPhone) {
    return (
      <DropArea onFiles={addFiles}>
        {problems}
        {/* Only the custom crop needs the page, to draw the frame on it. */}
        {manualBox && <div className="mb-5">{originalPage}</div>}

        <ul className="max-h-40 space-y-2 overflow-y-auto">
          {files.map((file) => {
            const own = labels.filter((label) => label.file === file).length;
            return (
              <li key={file.id} className="flex items-center gap-3">
                {file.platform ? (
                  <MarketIcon id={file.platform} className="size-8" />
                ) : (
                  <FileText className="size-7 shrink-0 text-muted" />
                )}
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate font-semibold">{file.name}</span>
                  <span className="block text-sm text-muted">
                    {own ? `${count(own, 'label')} found` : 'No label found'}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {leftOut > 0 && <p className="mt-2 text-sm text-muted">{count(leftOut, 'invoice or empty page')} left out</p>}

        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button
            type="button"
            className="btn-secondary min-h-13 px-3 text-base min-[22rem]:px-5"
            disabled={Boolean(busy)}
            onClick={clear}
          >
            <X className="size-5" />
            Clear
          </button>
          <button
            type="button"
            className="btn-primary px-2 whitespace-nowrap"
            disabled={Boolean(busy || job) || !labels.length}
            onClick={offerDownload}
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" />
            ) : job ? (
              <Check className="size-5" />
            ) : (
              <Crop className="size-5" />
            )}
            {busy || (job ? 'Cropped' : `Crop ${count(labels.length, 'label')}`)}
          </button>
        </div>

        <div className="mt-3">{paperChoice}</div>

        {job && (
          <section ref={result} aria-labelledby="download-title" className="mt-6 scroll-mt-4 border-t border-line pt-5">
            <DownloadPanel job={job} onMerge={onMerge} />
            <FilePicker
              className="btn-highlight mt-4 min-h-14 font-bold"
              disabled={Boolean(busy)}
              onFiles={cropAnother}
            >
              <Plus className="size-5 shrink-0" strokeWidth={2.5} />
              Crop another
            </FilePicker>
          </section>
        )}
        {cropped.length > (job ? 1 : 0) && <CroppedList className="mt-6 border-t border-line pt-5" onMerge={onMerge} />}
        {job && <AdSpace place="below-download" className="mt-8" />}
      </DropArea>
    );
  }

  return (
    <DropArea onFiles={addFiles}>
      {problems}
      <div className="@container">
        <div className="grid gap-x-6 gap-y-8 @xl:grid-cols-[minmax(0,1fr)_18.75rem] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18.75rem]">
          {originalPage}

          <section aria-label="Print preview">
            <h2 className="mb-2 flex h-9 items-center text-sm font-semibold">Print preview</h2>
            <div className="rounded-xl bg-well p-4">
              <canvas
                ref={printCanvas}
                role="img"
                aria-label="The first sheet as it will print"
                className={`mx-auto w-full max-w-80 bg-white ${printIndex < 0 ? 'hidden' : 'block'}`}
              />
              {printIndex < 0 && (
                <p className="px-4 py-16 text-center text-sm text-muted">
                  {crop?.kind === 'blank'
                    ? 'This page is empty, so it is left out.'
                    : 'This page is an invoice, so it is left out.'}
                </p>
              )}
            </div>
          </section>

          <div className="mx-auto w-full max-w-md @xl:col-start-2 @xl:row-span-2 @xl:row-start-1 @4xl:col-start-3 @4xl:row-span-1">
            {paperChoice}

            <div className="mt-4 flex items-center justify-between gap-3 text-sm">
              <label className={`flex min-h-11 items-center gap-2 ${manualBox ? 'opacity-50' : 'cursor-pointer'}`}>
                <input
                  type="checkbox"
                  className="size-4 accent-accent"
                  checked={removeInvoice}
                  disabled={Boolean(manualBox)}
                  onChange={(e) => setRemoveInvoice(e.target.checked)}
                />
                Remove invoice
              </label>
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setRotation(((rotation + 90) % 360) as Rotation)}
              >
                <RotateCw className="size-4" />
                Turn
              </button>
            </div>
            <label className="mt-1 flex items-center gap-3 text-sm">
              Margin
              <input
                type="range"
                min={0}
                max={20}
                value={margin}
                className="min-w-0 flex-1 accent-accent"
                onChange={(e) => setMargin(Number(e.target.value))}
              />
              <span className="w-12 text-right text-muted tabular-nums">{(margin * 0.3528).toFixed(1)} mm</span>
            </label>

            <ul className="mt-4 max-h-36 overflow-y-auto border-t border-line pt-2 text-sm">
              {files.map((file) => (
                <li key={file.id} className="flex items-center gap-2">
                  {file.platform ? (
                    <span title={PLATFORM_LABELS[file.platform]}>
                      <MarketIcon id={file.platform} className="size-6" />
                      <span className="sr-only">{PLATFORM_LABELS[file.platform]}</span>
                    </span>
                  ) : (
                    <FileText className="size-5 text-muted" />
                  )}
                  <span className="min-w-0 flex-1 truncate" title={file.name}>
                    {file.name}
                  </span>
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label={`Remove ${file.name}`}
                    disabled={Boolean(busy)}
                    onClick={() => removeFile(file)}
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <FilePicker className="btn-quiet" disabled={Boolean(busy)} onFiles={addFiles}>
              <Plus className="size-4" />
              Add more PDFs
            </FilePicker>

            <AdSpace place="above-download" className="mt-5" />
            <button
              type="button"
              className="btn-primary mt-6 w-full"
              disabled={Boolean(busy) || !labels.length}
              onClick={offerDownload}
            >
              {busy ? <Loader2 className="size-5 animate-spin" /> : <Download className="size-5" />}
              {busy || `Download ${count(labels.length, 'label')}`}
            </button>
            <p role="status" className="mt-2 min-h-6 text-center text-sm text-muted">
              {saved || (leftOut > 0 && `${count(leftOut, 'invoice or empty page')} left out`)}
            </p>
            <MergeOffer className="mt-4" onMerge={onMerge} />
            <AdSpace place="below-download" className="mt-6" />
          </div>
        </div>
      </div>
      {/* The offer to merge is next to the download button here. */}
      <CroppedList className="mt-8 border-t border-line pt-6" except={files.map((file) => file.id)} />
      {job && <DownloadSheet job={job} onMerge={onMerge} onClose={() => setJob(null)} />}
    </DropArea>
  );
}

/** Sizes shown first. The others sit behind "More sizes". */
const MAIN_SIZES: PresetId[] = ['thermal-4x6', 'a4-1up', 'a4-2up', 'a4-4up'];

/** The print size, closed to one line with the current choice until "Change" is pressed. */
function SizePicker({ preset, onChange }: { preset: PresetId; onChange: (id: PresetId) => void }) {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const current = presetOf(preset);
  const shown = more || !MAIN_SIZES.includes(preset) ? PRESETS : PRESETS.filter((item) => MAIN_SIZES.includes(item.id));
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="print-sizes"
        onClick={() => setOpen(!open)}
        className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-ink"
      >
        <span className="flex w-8 shrink-0 justify-center" aria-hidden="true">
          <PaperIcon preset={preset} />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-xs text-muted">Print size</span>
          <span className="block font-semibold">{current.label}</span>
          <span className="block text-sm text-muted">{current.hint}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
          {open ? 'Close' : 'Change'}
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </span>
      </button>
      {open && (
        <fieldset id="print-sizes" className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
          <legend className="sr-only">Print size</legend>
          {shown.map((item) => (
            <label
              key={item.id}
              className="flex min-h-13 cursor-pointer items-center gap-3 border-b border-line px-3.5 py-2 last:border-b-0 hover:bg-well has-checked:bg-well has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="paper"
                className="sr-only"
                checked={preset === item.id}
                onChange={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
              />
              <span className="flex w-8 shrink-0 justify-center" aria-hidden="true">
                <PaperIcon preset={item.id} />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block font-semibold">{item.label}</span>
                <span className="block text-sm text-muted">{item.hint}</span>
              </span>
              {preset === item.id && <Check className="size-5 shrink-0" aria-hidden="true" />}
            </label>
          ))}
          {shown.length < PRESETS.length && (
            <button
              type="button"
              onClick={() => setMore(true)}
              className="flex min-h-11 w-full items-center justify-center gap-1 text-sm font-semibold text-muted hover:text-ink"
            >
              More sizes (A6, A5)
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
          )}
        </fieldset>
      )}
    </div>
  );
}
