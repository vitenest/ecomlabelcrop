import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileText, Plus, RotateCw, X } from 'lucide-react';
import { AdSpace } from './AdSpace';
import { DownloadSheet, type DownloadJob } from './DownloadSheet';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import { MarketIcon } from './MarketIcon';
import { dropCropped, takeMergeAll, useCropped, type CroppedPdf } from '../lib/cropped';
import type { MergeItem, Rotation } from '../lib/pdf';

const fromCropped = ({ id, name, data }: CroppedPdf): MergeItem => ({
  id,
  name: `${name.replace(/\.pdf$/i, '')} (cropped).pdf`,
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

  // Opened with "Merge cropped PDFs".
  useEffect(() => {
    const all = takeMergeAll();
    if (all.length) setItems(all.map(fromCropped));
  }, []);

  function change(next: MergeItem[]) {
    setItems(next);
    setError('');
  }

  function addFiles(chosen: File[]) {
    const pdfs = chosen.filter(isPdf);
    change([
      ...items,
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
        <EmptyState from="Many PDFs" fromHint="In any order" to="One PDF" toHint="Ready to print" onFiles={addFiles} />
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
            {canMerge ? 'Add more PDFs' : items.length ? 'Add another PDF' : 'Choose PDF files'}
          </span>
          <span className="block text-sm" role="status">
            {canMerge
              ? `${items.length} PDFs ready to merge`
              : suggestions.length
                ? 'You need at least 2 PDFs. Choose files or use your cropped PDFs below'
                : 'You need at least 2 PDFs to merge'}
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
              <li key={pdf.id} className="flex items-center gap-3 rounded-lg border border-line py-2 pr-1 pl-3 text-sm">
                {pdf.platform ? (
                  <MarketIcon id={pdf.platform} className="size-7" />
                ) : (
                  <FileText className="size-6 shrink-0 text-muted" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium" title={pdf.name}>
                    {pdf.name}
                  </span>
                  <span className="block text-muted">
                    {pdf.labels} {pdf.labels === 1 ? 'label' : 'labels'}, {pdf.paper}
                  </span>
                </span>
                <button
                  type="button"
                  className="btn-primary min-h-10 gap-1.5 px-4 text-sm"
                  aria-label={`Add ${pdf.name}`}
                  onClick={() => change([...items, fromCropped(pdf)])}
                >
                  <Plus className="size-4" />
                  Add
                </button>
                <button
                  type="button"
                  className="btn-icon"
                  aria-label={`Remove ${pdf.name} from your cropped PDFs`}
                  onClick={() => dropCropped(pdf.id)}
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {canMerge && (
        <div className="mx-auto mt-6 max-w-sm">
          <AdSpace place="above-download" />
          <button type="button" className="btn-primary mt-6 w-full" onClick={openSheet}>
            <Download className="size-5" />
            Download merged PDF
          </button>
          <AdSpace place="below-download" className="mt-8" />
        </div>
      )}
      {job && <DownloadSheet job={job} onClose={() => setJob(null)} />}
    </DropArea>
  );
}
