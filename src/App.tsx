import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ChevronDown, Layers, MonitorSmartphone, Moon, Printer, ReceiptText, Sun } from 'lucide-react';
import { AdSpace } from './components/AdSpace';
import { Cropper } from './components/Cropper';
import { Merger } from './components/Merger';
import { MarketIcon } from './components/MarketIcon';
import { adsEnabled, loadAds } from './lib/ads';
import { PAGES, cropPages, pageAt, type Page } from './lib/pages';
import { updateHead } from './lib/seo';
import { registerTools, type CropControls } from './lib/webmcp';

type Navigate = (slug: string) => void;

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('ecomlabel-theme', dark ? 'dark' : 'light');
  } catch {
    // Storage can be off. The choice then lasts until the page closes.
  }
}

interface LinkProps {
  to: string;
  navigate: Navigate;
  className?: string;
  current?: boolean;
  children: ReactNode;
}

function Link({ to, navigate, className, current, children }: LinkProps) {
  function open(event: MouseEvent) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }
  return (
    <a href={to} onClick={open} className={className} aria-current={current ? 'page' : undefined}>
      {children}
    </a>
  );
}

const BENEFITS = [
  {
    icon: MonitorSmartphone,
    title: 'Runs on your device',
    text: 'Your phone or computer does all the work. No PDF is uploaded or stored.',
  },
  { icon: ReceiptText, title: 'Invoice removed', text: 'The label is found on every page and cut out to its edges.' },
  { icon: Layers, title: 'Made for bulk', text: 'Many files and pages become one PDF, in the same order.' },
  { icon: Printer, title: 'Any printer', text: '4×6 thermal stickers, or 2 or 4 labels on an A4 sheet.' },
];

function Benefits() {
  return (
    <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
      {BENEFITS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Icon className="size-5.5" strokeWidth={1.9} />
          </span>
          <span>
            <span className="block font-bold leading-snug">{title}</span>
            <span className="mt-0.5 block text-sm text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Steps({ steps }: { steps: NonNullable<Page['steps']> }) {
  return (
    <section className="mt-20">
      <h2 className="heading">{steps.heading}</h2>
      <ol
        className={`mt-7 grid gap-5 sm:grid-cols-2 ${steps.items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
      >
        {steps.items.map((step, i) => (
          <li key={step} className="rounded-2xl border border-line bg-surface p-6">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-accent font-bold text-on-accent"
            >
              {i + 1}
            </span>
            <p className="mt-4">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Article({ page }: { page: Page }) {
  // The questions stand beside the text, unless that place belongs to the sidebar ad.
  const sideBySide = !adsEnabled && page.faqs.length > 0;
  return (
    <article className={`min-w-0 flex-1 ${sideBySide ? 'grid gap-x-16 lg:grid-cols-2' : 'max-w-3xl'}`}>
      <div>
        {page.sections.map((section, i) => (
          <Fragment key={section.heading}>
            <section className="mb-12">
              <h2 className="heading">{section.heading}</h2>
              {section.paragraphs.map((text) => (
                <p key={text} className="mt-4 text-muted">
                  {text}
                </p>
              ))}
            </section>
            {i === 0 && page.tool !== 'none' && <AdSpace slot="in-content" className="mb-12" />}
          </Fragment>
        ))}
      </div>
      {page.faqs.length > 0 && (
        <section>
          <h2 className="heading">Common questions</h2>
          <div className="mt-6 space-y-3">
            {page.faqs.map(({ q, a }, i) => (
              <details key={q} open={i === 0} className="group rounded-2xl border border-line bg-surface">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <h3 className="font-bold">{q}</h3>
                  <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function Logo({ navigate }: { navigate: Navigate }) {
  return (
    <Link to="/" navigate={navigate} className="inline-flex items-center gap-2 font-extrabold tracking-tight whitespace-nowrap sm:gap-3 sm:text-lg">
      <img src="/favicon.svg" alt="" width="36" height="36" className="size-8 sm:size-9" />
      <span>
        EcomLabel <span className="text-accent">Crop</span>
      </span>
    </Link>
  );
}

export function App({ path: firstPath }: { path: string }) {
  const [path, setPath] = useState(firstPath);
  const controls = useRef<CropControls | null>(null);
  const page = pageAt(path);

  function navigate(slug: string) {
    if (slug !== window.location.pathname) window.history.pushState(null, '', slug);
    setPath(slug);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    const back = () => setPath(window.location.pathname);
    window.addEventListener('popstate', back);
    loadAds();
    const removeTools = registerTools(controls, navigate);
    return () => {
      window.removeEventListener('popstate', back);
      removeTools?.();
    };
  }, []);

  useEffect(() => {
    if (page) updateHead(page);
  }, [page]);

  const container = 'mx-auto w-full max-w-7xl px-5 sm:px-8';
  const isTool = page !== undefined && page.tool !== 'none';

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className={`${container} flex h-18 items-center justify-between gap-4`}>
          <Logo navigate={navigate} />
          <nav aria-label="Tools" className="flex items-center gap-1 text-[0.95rem] font-semibold">
            <Link to="/" navigate={navigate} current={page?.tool === 'crop'} className="tab">
              Crop
            </Link>
            <Link to="/merge-label-pdf" navigate={navigate} current={page?.tool === 'merge'} className="tab">
              Merge
            </Link>
            <button
              type="button"
              className="btn-icon sm:ml-2"
              aria-label="Switch between light and dark"
              onClick={toggleTheme}
            >
              <Moon className="size-5 dark:hidden" />
              <Sun className="hidden size-5 dark:block" />
            </button>
          </nav>
        </div>
      </header>

      <main className="relative pb-24">
        {/* A tinted band that the tool stands on */}
        <div aria-hidden="true" className={`absolute inset-x-0 top-0 -z-10 bg-band ${isTool ? 'h-96' : 'h-full'}`} />
        <div className={container}>
          {!page ? (
            <div className="py-28 text-center">
              <h1 className="text-4xl font-extrabold tracking-tight">Page not found</h1>
              <p className="mt-4 text-lg text-muted">
                This address does not exist. The label cropper is one click away.
              </p>
              <Link to="/" navigate={navigate} className="btn-primary mt-8">
                Open the label cropper
              </Link>
            </div>
          ) : (
            <>
              <div className="pb-8 pt-10 sm:pt-14">
                <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{page.h1}</h1>
                <p className="mt-3 max-w-3xl text-lg text-muted text-pretty sm:text-xl">{page.intro}</p>
              </div>

              {page.tool === 'crop' && (
                <nav
                  aria-label="Marketplaces"
                  className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0"
                >
                  {cropPages.map((item) => (
                    <Link key={item.slug} to={item.slug} navigate={navigate} current={item === page} className="chip">
                      <MarketIcon id={item.platform} className="size-7" />
                      {item.name}
                    </Link>
                  ))}
                </nav>
              )}

              {page.tool === 'crop' && (
                <Cropper platform={page.platform} controls={controls} onAutomatic={() => navigate('/')} />
              )}
              {page.tool === 'merge' && <Merger />}

              {page.tool === 'crop' && <Benefits />}
              {isTool && (
                <>
                  <AdSpace slot="below-tool" className="mt-14" />
                  <AdSpace slot="below-tool-mobile" className="mt-14" />
                </>
              )}

              {page.steps && <Steps steps={page.steps} />}

              <div className={`flex justify-between gap-16 ${isTool ? 'mt-20' : 'mt-6'}`}>
                <Article page={page} />
                {isTool && <AdSpace slot="sidebar" className="sticky top-8 self-start" />}
              </div>

              {isTool && (
                <>
                  <AdSpace slot="footer" className="mt-20" />
                  <AdSpace slot="footer-mobile" className="mt-20" />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-line bg-well">
        <div className={`${container} grid gap-10 py-14 md:grid-cols-[1.4fr_2fr_1fr]`}>
          <div>
            <Logo navigate={navigate} />
            <p className="mt-4 max-w-xs text-sm text-muted">
              Labels are cropped on your own device. No PDF is uploaded or stored.
            </p>
          </div>
          <nav aria-label="Label croppers">
            <p className="font-bold">Label croppers</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
              {cropPages.map((item) => (
                <li key={item.slug}>
                  <Link to={item.slug} navigate={navigate} className="nav-link inline-block">
                    {item.slug === '/' ? 'All marketplaces' : `${item.name} label crop`}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="More">
            <p className="font-bold">More</p>
            <ul className="mt-3 space-y-1 text-sm">
              {PAGES.filter((item) => item.tool !== 'crop').map((item) => (
                <li key={item.slug}>
                  <Link to={item.slug} navigate={navigate} className="nav-link inline-block">
                    {item.name}
                  </Link>
                </li>
              ))}
              <li>
                <a href="https://vitenest.com/" className="nav-link inline-block">
                  ViteNest
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className={container}>
          <p className="border-t border-line py-6 text-sm text-muted">
            Made by ViteNest. Not connected to the marketplaces named here.
          </p>
        </div>
      </footer>
    </>
  );
}
