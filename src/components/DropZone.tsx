import { useState, type DragEvent, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { CropPicture } from './CropPicture';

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
      className={`rounded-2xl transition-shadow ${over ? 'ring-2 ring-accent ring-offset-4 ring-offset-surface' : ''}`}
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
  title: string;
  picture?: boolean;
  busy?: string;
  onFiles: (files: File[]) => void;
}

export function EmptyState({ title, picture, busy, onFiles }: EmptyStateProps) {
  return (
    <FilePicker
      onFiles={onFiles}
      disabled={Boolean(busy)}
      className="flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-2xl bg-well px-6 py-10 text-center"
    >
      {picture && <CropPicture className="mb-6 w-56" />}
      <span className="btn-primary">
        {busy ? (
          <>
            <Loader2 className="size-5 animate-spin" />
            <span role="status">{busy}</span>
          </>
        ) : (
          'Choose PDF files'
        )}
      </span>
      <span className="mt-3 text-sm text-muted">{title}</span>
    </FilePicker>
  );
}

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
