import { Combine, FilePlus2 } from 'lucide-react';
import { FilePicker } from './DropZone';
import { askMerge, useCropped } from '../lib/cropped';

/** Leads from the cropped PDFs to the merge page, with or without PDFs from the user's device. */
export function MergeOffer({ className, onMerge }: { className: string; onMerge: () => void }) {
  const { length } = useCropped();
  if (!length) return null;

  function merge(own: File[] = []) {
    askMerge(own);
    onMerge();
  }

  return (
    <div className={`grid gap-2 ${className}`}>
      {length > 1 && (
        <button type="button" className="btn-highlight w-full" onClick={() => merge()}>
          <Combine className="size-6 shrink-0" />
          <span>
            <span className="block text-lg leading-tight font-bold">Merge cropped PDFs</span>
            <span className="block text-sm">Join your {length} cropped PDFs into one file</span>
          </span>
        </button>
      )}
      <FilePicker
        className="flex min-h-16 cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-line px-5 py-2.5 transition-colors hover:border-ink"
        onFiles={(own) => own.length > 0 && merge(own)}
      >
        <FilePlus2 className="size-6 shrink-0" aria-hidden="true" />
        <span>
          <span className="block leading-tight font-bold">Add my own label</span>
          <span className="block text-sm text-muted">
            Merge a PDF from your device with {length > 1 ? 'these' : 'your cropped PDF'}
          </span>
        </span>
      </FilePicker>
    </div>
  );
}
