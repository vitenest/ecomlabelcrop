import { useState, type DragEvent, type ReactNode } from 'react';
import { FileUp, Loader2 } from 'lucide-react';

interface PickerProps {
  className: string;
  children: ReactNode;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

/** A button that opens the file window. */
export function FilePicker({ className, children, disabled, onFiles }: PickerProps) {
  return (
    <label className={`${className} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}>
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
      className={`rounded-2xl border bg-surface transition-colors ${over ? 'border-accent ring-4 ring-accent/20' : 'border-line'}`}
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

export function EmptyState({ title, hint, busy, onFiles }: { title: string; hint: string; busy?: string; onFiles: (files: File[]) => void }) {
  return (
    <FilePicker
      onFiles={onFiles}
      disabled={Boolean(busy)}
      className="m-2 flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line px-6 py-10 text-center transition-colors hover:border-accent hover:bg-accent-soft"
    >
      {busy ? <Loader2 className="size-8 animate-spin text-accent" /> : <FileUp className="size-8 text-accent" strokeWidth={1.5} />}
      <span className="mt-4 text-lg font-semibold" role="status">
        {busy || title}
      </span>
      <span className="mt-1 text-sm text-muted">{hint}</span>
      {!busy && <span className="btn-primary mt-6">Choose PDF files</span>}
    </FilePicker>
  );
}

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
