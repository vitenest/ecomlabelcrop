import { useState, type DragEvent, type ReactNode } from 'react';
import { FileUp, Loader2, UploadCloud } from 'lucide-react';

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
      className={`${className} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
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
      className={`rounded-3xl border bg-surface shadow-card transition-colors ${over ? 'border-accent ring-4 ring-accent/20' : 'border-line'}`}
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

export function EmptyState({
  title,
  hint,
  busy,
  onFiles,
}: {
  title: string;
  hint: string;
  busy?: string;
  onFiles: (files: File[]) => void;
}) {
  return (
    <FilePicker
      onFiles={onFiles}
      disabled={Boolean(busy)}
      className="group flex min-h-80 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-accent/35 px-6 py-12 text-center transition-colors hover:border-accent hover:bg-accent-soft"
    >
      <span className="flex size-16 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform group-hover:-translate-y-1">
        {busy ? <Loader2 className="size-8 animate-spin" /> : <UploadCloud className="size-8" strokeWidth={1.75} />}
      </span>
      <span className="mt-5 text-xl font-bold tracking-tight" role="status">
        {busy || title}
      </span>
      <span className="mt-1.5 text-muted">{hint}</span>
      {!busy && (
        <span className="btn-primary mt-7">
          <FileUp className="size-5" />
          Choose PDF files
        </span>
      )}
    </FilePicker>
  );
}

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
