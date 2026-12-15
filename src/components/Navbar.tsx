import { Scissors, ShieldCheck } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E5E7EB] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-center gap-2 text-[#111827] no-underline">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
              <Scissors className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight sm:text-lg">
              ViteNest LabelCrop
            </span>
          </a>

          <span className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#FAFAFC] px-3 py-1 text-xs font-medium text-[#6B7280] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
            Free • Fast • Private (Client-side)
          </span>
        </div>

        <nav className="flex items-center gap-5 text-sm font-medium text-[#6B7280]">
          <a
            href="#supported-platforms"
            className="transition-colors hover:text-[#111827]"
          >
            Supported Platforms
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-[#111827]"
          >
            How it Works
          </a>
        </nav>
      </div>
    </header>
  );
}
