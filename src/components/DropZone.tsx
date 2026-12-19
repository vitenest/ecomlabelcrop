import { useState, type DragEvent, type ReactNode } from 'react';
import { FileUp, Loader2 } from 'lucide-react';
import { Barcode } from './Barcode';

interface PickerProps {
  className: string;
  children: ReactNode;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

/** A button that opens the file window. */
export function FilePicker({ className, children, disabled, onFiles }: PickerProps) {
  return (
    <label
      className={`${className} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink`}
    >
      <input
        type="file"
        accept="application/pdf,.pdf"
        multiple
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = ''; // so the same file can be chosen again
        }}
      />
      {children}
    </label>
  );
}

/** Lets files be dropped anywhere on its content. */
export function DropArea({ children, onFiles }: { children: ReactNode; onFiles: (files: File[]) => void }) {
  const [over, setOver] = useState(false);
  const leave = (event: DragEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
  };
  return (
    <div
      data-over={over || undefined}
      className="group/drop"
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={leave}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        onFiles(Array.from(event.dataTransfer.files));
      }}
    >
      {children}
    </div>
  );
}

interface EmptyStateProps {
  from: string;
  fromHint: string;
  to: string;
  toHint: string;
  /** Shows the invoice as a slip that is cut off below the label. */
  cutsInvoice?: boolean;
  /** The text of the button. */
  action?: string;
  busy?: string;
  onFiles: (files: File[]) => void;
}

const MARKS = [
  '-top-3 -left-3 border-t-5 border-l-5 group-hover:translate-1.5',
  '-top-3 -right-3 border-t-5 border-r-5 group-hover:-translate-x-1.5 group-hover:translate-y-1.5',
  '-bottom-3 -left-3 border-b-5 border-l-5 group-hover:translate-x-1.5 group-hover:-translate-y-1.5',
  '-right-3 -bottom-3 border-r-5 border-b-5 group-hover:-translate-1.5',
];

/** The upload area, drawn as a shipping label with the invoice cut off below. Paper stays white in the dark design. */
export function EmptyState({
  from,
  fromHint,
  to,
  toHint,
  cutsInvoice,
  action = 'Choose PDF files',
  busy,
  onFiles,
}: EmptyStateProps) {
  return (
    <div className="ship-label mx-auto w-full max-w-[47rem] p-3 text-[#111]">
      <div className="group relative z-10">
        {MARKS.map((place) => (
          <span key={place} className={`mark absolute size-9 border-pop ${place}`} aria-hidden="true" />
        ))}
        <FilePicker
          onFiles={onFiles}
          disabled={Boolean(busy)}
          className="relative block cursor-pointer rounded-sm border-2 border-[#111] bg-white group-data-over/drop:bg-tint"
        >
          <span className="grid grid-cols-2 border-b-2 border-[#111]">
            {[
              ['From', from, fromHint],
              ['To', to, toHint],
            ].map(([title, name, hint], i) => (
              <span key={title} className={`block p-4 sm:px-5 ${i ? 'border-l-2 border-[#111]' : ''}`}>
                <span className="block text-xs text-[#595959]">{title}</span>
                <span className="display block text-lg leading-tight">{name}</span>
                <span className="mt-0.5 block text-sm leading-snug text-[#595959]">{hint}</span>
              </span>
            ))}
          </span>
          <span className="flex flex-col items-center px-5 py-9 text-center sm:py-12">
            <span className="inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-[#111] px-8 text-lg font-bold text-white transition group-hover:bg-[#333]">
              {busy ? (
                <Loader2 className="size-5 animate-spin text-pop" />
              ) : (
                <FileUp className="size-5 text-pop" aria-hidden="true" />
              )}
              <span role="status">{busy ?? action}</span>
            </span>
            <span className="mt-3 text-[#595959]">or drop them here</span>
          </span>
          <span className="block border-t-2 border-[#111] px-4 pt-4 pb-3 sm:px-5">
            <Barcode className="h-10 w-full" />
            <span className="mt-2 block text-center text-sm font-semibold">Stays on your device. Never uploaded.</span>
          </span>
        </FilePicker>
      </div>
      {cutsInvoice && (
        <div
          className="slip mt-1 border-t-2 border-dashed border-[#111]/50 bg-[#e8e8e8] px-5 pt-3 pb-5"
          aria-hidden="true"
        >
          <p className="text-sm font-semibold text-[#595959] line-through decoration-2">Tax invoice</p>
          <div className="mt-2 h-1.5 w-4/5 rounded-full bg-[#111]/15" />
          <div className="mt-2 h-1.5 w-3/5 rounded-full bg-[#111]/15" />
        </div>
      )}
    </div>
  );
}

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
