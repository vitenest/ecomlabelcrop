import { useState, type DragEvent, type ReactNode } from 'react';
import { FileText, FileUp, Loader2, Lock } from 'lucide-react';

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
  /** What to pick, e.g. "Select your label PDF". */
  title: string;
  /** One short line on what happens next. */
  hint: string;
  /** The text of the button. */
  action?: string;
  busy?: string;
  onFiles: (files: File[]) => void;
}

/** Yellow crop marks at the corners, as in the logo. They close in a little on hover. */
const CORNERS = [
  '-top-2 -left-2 rounded-tl-lg border-t-4 border-l-4 group-hover:translate-1',
  '-top-2 -right-2 rounded-tr-lg border-t-4 border-r-4 group-hover:-translate-x-1 group-hover:translate-y-1',
  '-bottom-2 -left-2 rounded-bl-lg border-b-4 border-l-4 group-hover:translate-x-1 group-hover:-translate-y-1',
  '-right-2 -bottom-2 rounded-br-lg border-r-4 border-b-4 group-hover:-translate-1',
];

/** The upload area: one clear box with one button, in the black and yellow of the site. Files can also be dropped on it. */
export function EmptyState({ title, hint, action = 'Choose PDF files', busy, onFiles }: EmptyStateProps) {
  return (
    <div className="group relative mx-auto w-full max-w-[47rem]">
      {CORNERS.map((place) => (
        <span
          key={place}
          className={`pointer-events-none absolute z-10 size-8 border-pop transition-transform duration-300 motion-reduce:transition-none ${place}`}
          aria-hidden="true"
        />
      ))}
      <FilePicker
        onFiles={onFiles}
        disabled={Boolean(busy)}
        className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-ink bg-surface px-6 py-10 text-center transition-colors group-data-over/drop:bg-tint group-data-over/drop:text-[#111] sm:py-12"
      >
        <span className="grid size-14 place-items-center rounded-xl bg-pop text-[#111]" aria-hidden="true">
          <FileText className="size-7" strokeWidth={2.25} />
        </span>
        <span className="display mt-4 block text-xl leading-tight sm:text-2xl">{title}</span>
        <span className="mt-1.5 block max-w-md text-muted group-data-over/drop:text-[#595959]">{hint}</span>
        <span className="mt-6 inline-flex min-h-13 items-center justify-center gap-2.5 rounded-lg bg-brand px-7 text-lg font-bold text-on-brand transition group-hover:opacity-85">
          {busy ? (
            <Loader2 className="size-5 animate-spin text-pop dark:text-current" aria-hidden="true" />
          ) : (
            <FileUp className="size-5 text-pop dark:text-current" aria-hidden="true" />
          )}
          <span role="status">{busy ?? action}</span>
        </span>
        <span className="mt-3 block text-sm text-muted group-data-over/drop:text-[#595959]">or drag and drop here</span>
        <span className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-xs font-semibold text-[#111]">
          <Lock className="size-3.5" aria-hidden="true" />
          PDF only · stays on your device
        </span>
      </FilePicker>
    </div>
  );
}

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
