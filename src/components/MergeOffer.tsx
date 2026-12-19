import { Combine } from 'lucide-react';
import { askMergeAll, useCropped } from '../lib/cropped';

/** Shown under the cropper as soon as two PDFs have been cropped. */
export function MergeOffer({ className, onMerge }: { className: string; onMerge: () => void }) {
  const { length } = useCropped();
  if (length < 2) return null;
  return (
    <div className={className}>
      <button
        type="button"
        className="btn-highlight w-full"
        onClick={() => {
          askMergeAll();
          onMerge();
        }}
      >
        <Combine className="size-6 shrink-0" />
        <span>
          <span className="block text-lg leading-tight font-bold">Merge cropped PDFs</span>
          <span className="block text-sm">Join your {length} cropped PDFs into one file</span>
        </span>
      </button>
    </div>
  );
}
