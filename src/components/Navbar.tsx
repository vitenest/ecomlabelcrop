import { ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onNavigate: (slug: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E5E7EB] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 text-[#111827] no-underline"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              fill="none"
              className="h-9 w-9 shrink-0 shadow-xs"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="16" fill="#2563EB" />
              <rect
                x="14"
                y="16"
                width="36"
                height="32"
                rx="6"
                fill="#FFFFFF"
                fillOpacity="0.16"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <path
                d="M22 25h20M22 32h14M22 39h10"
                stroke="#FFFFFF"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
              <circle cx="44" cy="40" r="8" fill="#10B981" stroke="#2563EB" strokeWidth="2.5" />
              <path
                d="M41 40l2 2 4-4"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-base font-bold tracking-tight sm:text-lg">
              ViteNest <span className="text-[#2563EB]">LabelCrop</span>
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
