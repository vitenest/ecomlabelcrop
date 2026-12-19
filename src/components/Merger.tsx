import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Loader2, Plus, RotateCw, X } from 'lucide-react';
import { DropArea, EmptyState, FilePicker, isPdf } from './DropZone';
import type { MergeItem, Rotation } from '../lib/pdf';

export function Merger() {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  function change(next: MergeItem[]) {
    setItems(next);
    setError('');
    setSaved(false);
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

  async function download() {
    setBusy(true);
    setError('');
    try {
      const { mergePdfs, savePdf } = await import('../lib/pdf');
      savePdf(await mergePdfs(items), 'merged-labels.pdf');
      setSaved(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'The PDFs could not be merged.');
    }
    setBusy(false);
  }

  const problem = error && (
    <p role="alert" className="m-5 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      {error}
    </p>
  );

  if (!items.length) {
    return (
      <DropArea onFiles={addFiles}>
        <div className="p-3 sm:p-4">
          <EmptyState
            title="Drop the PDFs to merge here"
            hint="Two or more files. They stay on your device."
            onFiles={addFiles}
          />
        </div>
        {problem}
      </DropArea>
    );
  }

  return (
    <DropArea onFiles={addFiles}>
      {problem}
      <ol className="divide-y divide-line">
        {items.map((item, i) => (
          <li key={item.id} className="flex items-center gap-1 px-5 py-3 text-sm">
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5">
        <FilePicker className="btn-quiet cursor-pointer" onFiles={addFiles}>
          <Plus className="size-4" />
          Add more PDFs
        </FilePicker>
        <span role="status" className="text-sm text-muted">
          {saved && 'Saved.'}
        </span>
        <button type="button" className="btn-primary" disabled={busy} onClick={() => void download()}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {busy ? 'Merging…' : 'Download merged PDF'}
        </button>
      </div>
    </DropArea>
  );
}
