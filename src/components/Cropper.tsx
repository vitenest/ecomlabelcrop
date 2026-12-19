import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ChevronLeft, ChevronRight, Crop, Download, FileText, Loader2, Plus, RotateCw, X } from 'lucide-react';
import { CropFrame } from './CropFrame';
import { CropPicture } from './CropPicture';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import { MarketIcon } from './MarketIcon';
import { PaperIcon } from './PaperIcon';
import type { Box } from '../lib/detect';
import type { CropOptions, LabelFile, Rotation } from '../lib/pdf';
import { PLATFORM_LABELS, PRESETS, type PlatformId, type PresetId } from '../lib/platforms';
import type { CropControls } from '../lib/webmcp';

type Engine = typeof import('../lib/pdf');
const loadEngine = () => import('../lib/pdf');

const START_BOX: Box = { x: 0.05, y: 0.05, width: 0.9, height: 0.45 };
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

interface CropperProps {
  platform: PlatformId;
  controls: RefObject<CropControls | null>;
  onAutomatic: () => void;
}

export function Cropper({ platform, controls, onAutomatic }: CropperProps) {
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

  useEffect(() => setSaved(''), [files, options]);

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
  }, [engine, active?.file, active?.page]);

  useEffect(() => {
    const canvas = printCanvas.current;
    if (!engine || printIndex < 0 || !canvas) return;
    const { perSheet } = PRESETS.find((p) => p.id === options.preset)!;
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
  }, [engine, labels, options, printIndex]);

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
          added.push(
            await loaded.openLabelFile(file, (done, total) => setBusy(`Finding labels: page ${done} of ${total}`)),
          );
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
    setTimeout(() => engine?.closeFile(file), 500); // after the previews have let go of it
  }

  async function download(): Promise<number> {
    if (!engine || !labels.length || busy) return 0;
    setErrors([]);
    setBusy('Making your PDF…');
    try {
      const bytes = await engine.buildLabelPdf(labels, options);
      const names = new Set(files.map((file) => file.platform));
      const [only] = names;
      engine.savePdf(bytes, `${names.size === 1 && only ? `${only}-` : ''}labels-${preset}.pdf`);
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

  const problems = errors.length > 0 && (
    <ul role="alert" className="m-5 space-y-1 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );

  if (!active) {
    return (
      <DropArea onFiles={addFiles}>
        {/* Fetches the PDF tools when the user is about to need them. */}
        <div
          className="grid gap-4 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_24rem]"
          onPointerEnter={() => void loadEngine().catch(() => {})}
        >
          <EmptyState
            title="Drop your label PDFs here"
            hint="One or many files. They stay on your device."
            busy={preparing || undefined}
            onFiles={addFiles}
          />
          <div className="hidden flex-col items-center justify-center rounded-2xl bg-well p-8 lg:flex">
            <CropPicture className="w-full" />
            <p className="mt-5 text-center text-sm text-muted">Label kept, invoice gone, sized for your printer</p>
          </div>
        </div>
        {problems}
      </DropArea>
    );
  }

  return (
    <DropArea onFiles={addFiles}>
      {problems}
      <div className="grid md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20rem]">
        <section aria-label="Original page" className="border-line p-5 max-lg:border-b md:border-r">
          <div className="mb-4 flex h-9 items-center justify-between gap-2 text-sm">
            <h2 className="text-base font-bold">Original</h2>
            <div className="flex items-center gap-1">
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
          <div className="rounded-2xl bg-well p-5">
            <div className="relative mx-auto max-w-md shadow-paper">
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
            className="btn-quiet mt-3"
            onClick={() => {
              if (!manualBox) setManualBox(crop?.kind === 'label' ? crop.box : START_BOX);
              else if (platform === 'custom') onAutomatic();
              else setManualBox(null);
            }}
          >
            <Crop className="size-4" />
            {manualBox ? 'Use automatic crop' : 'Adjust crop'}
          </button>
          {manualBox && <p className="mt-1 text-sm text-muted">Drag the frame. It is used for every page.</p>}
        </section>

        <section aria-label="Print preview" className="border-line p-5 max-lg:border-b lg:border-r">
          <h2 className="mb-4 flex h-9 items-center text-base font-bold">Print preview</h2>
          <div className="rounded-2xl bg-well p-5">
            <canvas
              ref={printCanvas}
              role="img"
              aria-label="The first sheet as it will print"
              className={`mx-auto w-full max-w-80 bg-white shadow-paper ${printIndex < 0 ? 'hidden' : 'block'}`}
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

        <div className="space-y-6 p-5 md:max-lg:col-span-2">
          <fieldset>
            <legend className="mb-3 text-base font-bold">Paper</legend>
            <div className="grid gap-2 md:max-lg:grid-cols-3">
              {PRESETS.map((item) => (
                <label key={item.id} className="choice">
                  <input
                    type="radio"
                    name="paper"
                    className="accent-accent"
                    checked={preset === item.id}
                    onChange={() => setPreset(item.id)}
                  />
                  <span className="flex-1">
                    <span className="block font-semibold leading-tight">{item.label}</span>
                    <span className="text-xs text-muted">{item.hint}</span>
                  </span>
                  <PaperIcon preset={item.id} />
                </label>
              ))}
            </div>
          </fieldset>

          <label className={`flex items-center gap-2.5 text-sm ${manualBox ? 'opacity-50' : 'cursor-pointer'}`}>
            <input
              type="checkbox"
              className="size-4 accent-accent"
              checked={removeInvoice}
              disabled={Boolean(manualBox)}
              onChange={(e) => setRemoveInvoice(e.target.checked)}
            />
            Remove invoice
          </label>

          <div className="flex items-center gap-3 text-sm">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setRotation(((rotation + 90) % 360) as Rotation)}
            >
              <RotateCw className="size-4" />
              Turn
            </button>
            <label className="min-w-0 flex-1">
              <span className="text-xs text-muted">Margin {(margin * 0.3528).toFixed(1)} mm</span>
              <input
                type="range"
                min={0}
                max={20}
                value={margin}
                className="block w-full accent-accent"
                onChange={(e) => setMargin(Number(e.target.value))}
              />
            </label>
          </div>

          <div>
            <button
              type="button"
              className="btn-primary w-full"
              disabled={Boolean(busy) || !labels.length}
              onClick={() => void download()}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              {busy || `Download ${count(labels.length, 'label')}`}
            </button>
            <p role="status" className="mt-2 text-center text-sm text-muted">
              {saved || (leftOut > 0 && `${count(leftOut, 'invoice or empty page')} left out`)}
            </p>
          </div>

          <div>
            <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
              {files.map((file) => (
                <li key={file.id} className="flex items-center gap-2">
                  {file.platform ? (
                    <span title={PLATFORM_LABELS[file.platform]}>
                      <MarketIcon id={file.platform} />
                      <span className="sr-only">{PLATFORM_LABELS[file.platform]}</span>
                    </span>
                  ) : (
                    <FileText className="size-6 p-0.5 text-muted" />
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium" title={file.name}>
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
            <FilePicker className="btn-quiet mt-1 cursor-pointer" disabled={Boolean(busy)} onFiles={addFiles}>
              <Plus className="size-4" />
              Add more PDFs
            </FilePicker>
          </div>
        </div>
      </div>
    </DropArea>
  );
}
