import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Plus, RotateCw, X } from 'lucide-react';
import { AdSpace } from './AdSpace';
import { DownloadSheet, type DownloadJob } from './DownloadSheet';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import type { MergeItem, Rotation } from '../lib/pdf';

export function Merger({ onOpen }: { onOpen: (open: boolean) => void }) {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [job, setJob] = useState<DownloadJob | null>(null);
  const [error, setError] = useState('');

  const isOpen = items.length > 0;
  useEffect(() => {
    onOpen(isOpen);
    return () => onOpen(false);
  }, [isOpen, onOpen]);

  function change(next: MergeItem[]) {
    setItems(next);
    setError('');
  }

  function addFiles(chosen: File[]) {
    const pdfs = chosen.filter(isPdf);
    change([...items, ...pdfs.map((file) => ({ id: crypto.randomUUID(), file, rotation: 0 as Rotation }))]);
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
      what: items.length === 1 ? '1 file' : `${items.length} files`,
      fileName: 'merged-labels.pdf',
      build: async () => (await import('../lib/pdf')).mergePdfs(items),
    });
  }

  const problem = error && (
    <p role="alert" className="mb-4 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      {error}
    </p>
  );

  if (!items.length) {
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
      <ol className="divide-y divide-line border-y border-line">
        {items.map((item, i) => (
          <li key={item.id} className="flex items-center gap-1 py-2 text-sm">
            <span className="w-6 text-muted tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-medium" title={item.file.name}>
              {item.file.name}
            </span>
            {item.rotation > 0 && <span className="px-1 text-muted tabular-nums">{item.rotation}°</span>}
            <button
              type="button"
              className="btn-icon"
              aria-label={`Turn ${item.file.name} by 90 degrees`}
              onClick={() => turn(item)}
            >
              <RotateCw className="size-4" />
            </button>
            <button
              type="button"
              className="btn-icon"
              aria-label={`Move ${item.file.name} up`}
              disabled={i === 0}
              onClick={() => shift(i, i - 1)}
            >
              <ArrowUp className="size-4" />
            </button>
            <button
              type="button"
              className="btn-icon"
              aria-label={`Move ${item.file.name} down`}
              disabled={i === items.length - 1}
              onClick={() => shift(i, i + 1)}
            >
              <ArrowDown className="size-4" />
            </button>
            <button
              type="button"
              className="btn-icon"
              aria-label={`Remove ${item.file.name}`}
              onClick={() => change(items.filter((it) => it !== item))}
            >
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ol>
      <FilePicker className="btn-quiet mt-2" onFiles={addFiles}>
        <Plus className="size-4" />
        Add more PDFs
      </FilePicker>
      <div className="mx-auto mt-4 max-w-sm">
        <AdSpace place="above-download" />
        <button type="button" className="btn-primary mt-6 w-full" onClick={openSheet}>
          <Download className="size-5" />
          Download merged PDF
        </button>
        <AdSpace place="below-download" className="mt-8" />
      </div>
      {job && <DownloadSheet job={job} onClose={() => setJob(null)} />}
    </DropArea>
  );
}
