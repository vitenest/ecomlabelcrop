interface AdSlotProps {
  slotId: string;
  format?: 'leaderboard' | 'in-content' | 'footer';
  className?: string;
}

export function AdSlot({ slotId, format = 'in-content', className = '' }: AdSlotProps) {
  const heightClass =
    format === 'leaderboard'
      ? 'min-h-[60px] sm:min-h-[90px]'
      : format === 'footer'
        ? 'min-h-[90px]'
        : 'min-h-[100px] sm:min-h-[120px]';

  return (
    <div
      data-ad-slot={slotId}
      className={`mx-auto max-w-[1040px] px-4 sm:px-6 ${className}`}
    >
      <div
        className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-2 text-center transition-colors dark:border-slate-800 dark:bg-slate-900/50 ${heightClass}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Advertisement
        </span>
        <span className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
          Responsive Ad Slot ({slotId})
        </span>
      </div>
    </div>
  );
}
