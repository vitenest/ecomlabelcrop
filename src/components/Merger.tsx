import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Plus, RotateCw, X } from 'lucide-react';
import { AdSpace } from './AdSpace';
import { CroppedRow } from './CroppedList';
import { DownloadSheet, type DownloadJob } from './DownloadSheet';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import { croppedName, listCroppedPdfs, takeBrought, useCropped, type CroppedPdf } from '../lib/cropped';
import type { MergeItem, Rotation } from '../lib/pdf';

const fromCropped = ({ id, name, data }: CroppedPdf): MergeItem => ({
  id,
  name: croppedName(name),
  data,
  rotation: 0,
});

export function Merger({ onOpen }: { onOpen: (open: boolean) => void }) {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [job, setJob] = useState<DownloadJob | null>(null);
  const [error, setError] = useState('');

  const cropped = useCropped();
  const suggestions = cropped.filter((pdf) => !items.some((item) => item.id === pdf.id));

  const isOpen = items.length > 0 || cropped.length > 0;
  const canMerge = items.length > 1;
  useEffect(() => {
    onOpen(isOpen);
    return () => onOpen(false);
  }, [isOpen, onOpen]);

  const started = useRef(false);
  // Everything cropped in this tab is added at once. What the user takes out is offered below the list.
  useEffect(() => {
    if (started.current) return; // React runs this twice in development
    started.current = true;
    const ready = listCroppedPdfs().map(fromCropped);
    const own = takeBrought();
    if (ready.length || own.length) addFiles(own, ready);
  }, []);

  function change(next: MergeItem[]) {
    setItems(next);
    setError('');
  }

  function addFiles(chosen: File[], before = items) {
    const pdfs = chosen.filter(isPdf);
    change([
      ...before,
      ...pdfs.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        data: () => file.arrayBuffer(),
        rotation: 0 as Rotation,
      })),
    ]);
    if (pdfs.length < chosen.length) setError('Only PDF files can be merged. The others were skipped.');
  }

  function turn(item: MergeItem) {
    change(items.map((i) => (i === item ? { ...i, rotation: ((i.rotation + 90) % 360) as Rotation } : i)));
  }

  function shift(from: number, to: number) {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  }

  function openSheet() {
    setJob({
      what: `${items.length} files`,
      fileName: 'merged-labels.pdf',
      build: async () => (await import('../lib/pdf')).mergePdfs(items),
    });
  }

  const problem = error && (
    <p role="alert" className="mb-4 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      {error}
    </p>
  );

  if (!isOpen) {
    return (
      <DropArea onFiles={addFiles}>
        {problem}
        <EmptyState
          title="Select the PDFs to merge"
          hint="Pick two or more label PDFs. They are joined into one PDF, ready to print."
          onFiles={addFiles}
        />
      </DropArea>
    );
  }

  return (
    <DropArea onFiles={addFiles}>
      {problem}
      {items.length > 0 && (
        <ol className="mb-5 divide-y divide-line border-y border-line">
          {items.map((item, i) => (
            <li key={item.id} className="flex items-center gap-1 py-2 text-sm">
              <span className="w-6 text-muted tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium" title={item.name}>
                {item.name}
              </span>
              {item.rotation > 0 && <span className="px-1 text-muted tabular-nums">{item.rotation}°</span>}
              <button
                type="button"
                className="btn-icon"
                aria-label={`Turn ${item.name} by 90 degrees`}
                onClick={() => turn(item)}
              >
                <RotateCw className="size-4" />
              </button>
              <button
                type="button"
                className="btn-icon"
                aria-label={`Move ${item.name} up`}
                disabled={i === 0}
                onClick={() => shift(i, i - 1)}
              >
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                className="btn-icon"
                aria-label={`Move ${item.name} down`}
                disabled={i === items.length - 1}
                onClick={() => shift(i, i + 1)}
              >
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                className="btn-icon"
                aria-label={`Remove ${item.name}`}
                onClick={() => change(items.filter((it) => it !== item))}
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ol>
      )}
      <FilePicker className="btn-highlight" onFiles={addFiles}>
        <Plus className="size-6 shrink-0" strokeWidth={2.5} />
        <span>
          <span className="block text-lg leading-tight font-bold">
            {items.length ? 'Add my own label' : 'Choose PDF files'}
          </span>
          <span className="block text-sm" role="status">
            {canMerge
              ? `${items.length} PDFs ready to merge. Add more from your device`
              : suggestions.length
                ? 'You need at least 2 PDFs. Choose files or use your cropped PDFs below'
                : 'You need at least 2 PDFs. Choose one from your device'}
          </span>
        </span>
      </FilePicker>
      {suggestions.length > 0 && (
        <section className="mt-6" aria-labelledby="cropped-title">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h2 id="cropped-title" className="heading">
                Your cropped PDFs
              </h2>
              <p className="text-sm text-muted">Kept only while this tab is open.</p>
            </div>
            {suggestions.length > 1 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => change([...items, ...suggestions.map(fromCropped)])}
              >
                <Plus className="size-4" />
                Add all {suggestions.length}
              </button>
            )}
          </div>
          <ul className="mt-3 grid gap-2">
            {suggestions.map((pdf) => (
              <CroppedRow key={pdf.id} pdf={pdf}>
                <button
                  type="button"
                  className="btn-primary min-h-10 gap-1.5 px-4 text-sm"
                  aria-label={`Add ${pdf.name}`}
                  onClick={() => change([...items, fromCropped(pdf)])}
                >
                  <Plus className="size-4" />
                  Add
                </button>
              </CroppedRow>
            ))}
          </ul>
        </section>
      )}
      {items.length > 0 && (
        <div className="mx-auto mt-6 max-w-sm">
          <AdSpace place="above-download" />
          <button type="button" className="btn-primary mt-6 w-full" disabled={!canMerge} onClick={openSheet}>
            <Download className="size-5" />
            Download merged PDF
          </button>
          {!canMerge && <p className="mt-2 text-center text-sm text-muted">Add 1 more PDF to merge.</p>}
          <AdSpace place="below-download" className="mt-8" />
        </div>
      )}
      {job && <DownloadSheet job={job} onClose={() => setJob(null)} />}
    </DropArea>
  );
}
