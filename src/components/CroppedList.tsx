import { useState, type ReactNode } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { MarketIcon } from './MarketIcon';
import { MergeOffer } from './MergeOffer';
import { PLATFORM_LABELS } from '../lib/platforms';
import { croppedName, dropCropped, useCropped, type CroppedPdf } from '../lib/cropped';

/** One cropped PDF with its own buttons. */
export function CroppedRow({ pdf, children }: { pdf: CroppedPdf; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-line bg-surface py-2 pr-1 pl-3 text-sm">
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
          {pdf.platform && `${PLATFORM_LABELS[pdf.platform]}: `}
          {pdf.labels} {pdf.labels === 1 ? 'label' : 'labels'}, {pdf.paper}
        </span>
      </span>
      {children}
      <button
        type="button"
        className="btn-icon"
        aria-label={`Remove ${pdf.name} from your cropped PDFs`}
        onClick={() => dropCropped(pdf.id)}
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

interface CroppedListProps {
  className: string;
  /** Without it the list has no offer to merge. */
  onMerge?: () => void;
  /** Files that are open in the tool, so they are not listed twice. */
  except?: string[];
}

/** Everything cropped in this tab, to download again or to merge. */
export function CroppedList({ className, onMerge, except = [] }: CroppedListProps) {
  const cropped = useCropped().filter((pdf) => !except.includes(pdf.id));
  const [error, setError] = useState('');
  if (!cropped.length) return null;

  async function save(pdf: CroppedPdf) {
    setError('');
    try {
      const { savePdf } = await import('../lib/pdf');
      savePdf(await pdf.data(), croppedName(pdf.name));
    } catch {
      setError(`${pdf.name} could not be saved. Please crop it again.`);
    }
  }

  return (
    <section className={className} aria-labelledby="history-title">
      <h2 id="history-title" className="heading">
        Your cropped PDFs
      </h2>
      <p className="text-sm text-muted">Kept only while this tab is open.</p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-warn">
          {error}
        </p>
      )}
      <ul className="mt-3 grid gap-2">
        {cropped.map((pdf) => (
          <CroppedRow key={pdf.id} pdf={pdf}>
            <button type="button" className="btn-icon" aria-label={`Download ${pdf.name}`} onClick={() => save(pdf)}>
              <Download className="size-5" />
            </button>
          </CroppedRow>
        ))}
      </ul>
      {onMerge && <MergeOffer className="mt-3" onMerge={onMerge} />}
    </section>
  );
}
