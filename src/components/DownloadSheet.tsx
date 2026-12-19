import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Check, Download, Loader2, Printer, X } from 'lucide-react';
import { AdSpace } from './AdSpace';

export interface DownloadJob {
  /** For example "8 labels". */
  what: string;
  fileName: string;
  build: () => Promise<Uint8Array>;
}

const sizeOf = (bytes: number) =>
  bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`;

/** Makes the PDF and offers it. There is no waiting time: the button is there as soon as the file is. */
export function DownloadSheet({ job, onClose }: { job: DownloadJob; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [file, setFile] = useState<{ url: string; size: string } | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let url = '';
    let open = true;
    if (!dialog.current?.open) dialog.current?.showModal();
    job
      .build()
      .then((bytes) => {
        if (!open) return;
        url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
        setFile({ url, size: sizeOf(bytes.length) });
      })
      .catch((problem) => {
        if (open) setError(problem instanceof Error ? problem.message : 'Try fewer files at once.');
      });
    return () => {
      open = false;
      // A tab opened for printing may still be reading the file.
      if (url) setTimeout(() => URL.revokeObjectURL(url), 60_000);
    };
  }, [job]);

  function clickOutside(event: MouseEvent) {
    if (event.target === dialog.current) dialog.current.close();
  }

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby="sheet-title" onClose={onClose} onClick={clickOutside}>
      <div className="p-5 pb-7 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div role="status">
            <h2 id="sheet-title" className="text-lg font-semibold tracking-tight">
              {error ? 'The PDF could not be made' : file ? `${job.what} ready` : `Making ${job.what}…`}
            </h2>
            <p className="text-sm text-muted">
              {error || (file ? `${job.fileName}, ${file.size}` : 'This happens on your device.')}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon -mt-1 -mr-2"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X className="size-5" />
          </button>
        </div>

        {!error && (
          <div className="mt-5 grid gap-2">
            {file ? (
              <>
                <a href={file.url} download={job.fileName} className="btn-primary" onClick={() => setSaved(true)}>
                  {saved ? <Check className="size-5" /> : <Download className="size-5" />}
                  {saved ? 'Saved. Download again' : 'Download PDF'}
                </a>
                <a href={file.url} target="_blank" rel="noopener" className="btn-secondary">
                  <Printer className="size-4" />
                  Open to print
                </a>
              </>
            ) : (
              <span className="btn-primary opacity-50">
                <Loader2 className="size-5 animate-spin" />
                Please wait
              </span>
            )}
            <p className="mt-1 text-center text-sm text-muted">Print at 100% or “Actual size”.</p>
          </div>
        )}

        {/* Well away from the buttons, so nobody opens an ad by mistake. */}
        <AdSpace place="download-popup" className="mt-7 border-t border-line pt-4" />
      </div>
    </dialog>
  );
}
