import { Moon, ShieldCheck, Sun } from 'lucide-react';

interface NavbarProps {
  onNavigate: (slug: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Navbar({ onNavigate, theme, onToggleTheme }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 text-slate-900 no-underline dark:text-white"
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
            <span className="text-base font-extrabold tracking-tight sm:text-lg">
              EcomLabel{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
                Crop
              </span>
            </span>
          </a>

          <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Free • Fast • Private (Client-side)
          </span>
        </div>

        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600 sm:gap-5 dark:text-slate-300">
          <a
            href="#supported-platforms"
            className="hidden transition-colors hover:text-slate-900 sm:inline dark:hover:text-white"
          >
            Supported Platforms
          </a>
          <a
            href="#how-it-works"
            className="hidden transition-colors hover:text-slate-900 sm:inline dark:hover:text-white"
          >
            How it Works
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs transition-all hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
