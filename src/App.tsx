import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { LockKeyhole, Moon, Plus, Sun } from 'lucide-react';
import { AdRail, AdSpace } from './components/AdSpace';
import { Cropper } from './components/Cropper';
import { MarketIcon } from './components/MarketIcon';
import { Merger } from './components/Merger';
import { adsEnabled, loadAds } from './lib/ads';
import { loadGtm } from './lib/gtm';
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

function Article({ page }: { page: Page }) {
  const isTool = page.tool !== 'none';
  return (
    <article className="mx-auto max-w-[45.5rem]">
      {page.steps && (
        <section>
          <h2 className="heading">{page.steps.heading}</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted marker:text-ink">
            {page.steps.items.map((step) => (
              <li key={step} className="pl-1.5">
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}
      {isTool && <AdSpace place="in-content" className="mt-10" />}
      {page.sections.map((section) => (
        <Fragment key={section.heading}>
          <section className={isTool ? 'mt-10' : 'mt-8'}>
            <h2 className="heading">{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-3 text-muted">
                {text}
              </p>
            ))}
          </section>
        </Fragment>
      ))}
      {page.faqs.length > 0 && (
        <>
          <AdSpace place="questions" className="mt-10" />
          <section className="mt-10">
            <h2 className="heading">Common questions</h2>
            <div className="mt-3 divide-y divide-line border-y border-line">
              {page.faqs.map(({ q, a }) => (
                <details key={q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-medium">{q}</h3>
                    <Plus className="size-4 shrink-0 text-muted transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="pr-8 pb-4 text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
    </article>
  );
}

function ToolPage({ page, navigate, children }: { page: Page; navigate: Navigate; children: ReactNode }) {
  return (
    <>
      <AdSpace place="top" className="pt-5" />
      <div className="pt-8 pb-5 text-center sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem]">{page.h1}</h1>
        <p className="mt-1 text-muted text-pretty">{page.intro}</p>
      </div>

      {page.tool === 'crop' && (
        <nav
          aria-label="Marketplaces"
          className="no-scrollbar -mx-4 mb-4 flex gap-0.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:justify-center lg:px-0"
        >
          {cropPages.map((item) => (
            <Link key={item.slug} to={item.slug} navigate={navigate} current={item === page} className="chip">
              <MarketIcon id={item.platform} className="size-5" />
              {item.name}
            </Link>
          ))}
        </nav>
      )}

      {children}

      <p className="mt-4 text-center text-sm text-balance text-muted">
        <LockKeyhole className="mr-1.5 inline size-4 align-[-0.1875rem]" />
        Runs on your device. Your PDFs are never uploaded or stored.
      </p>

      <AdSpace place="below-tool" className="mt-10" />
      <div className="mt-14">
        <Article page={page} />
      </div>
      <AdSpace place="footer" className="mt-14" />
    </>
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
    loadGtm();
    const removeTools = registerTools(controls, navigate);
    return () => {
      window.removeEventListener('popstate', back);
      removeTools?.();
    };
  }, []);

  useEffect(() => {
    if (page) updateHead(page);
  }, [page]);

  const isTool = page !== undefined && page.tool !== 'none';
  const hasRails = adsEnabled() && isTool;

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-[67.5rem] items-center justify-between px-4 sm:px-6 wide:px-0">
          <Link to="/" navigate={navigate} className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
            <img src="/favicon.svg" alt="" width="26" height="26" />
            EcomLabel Crop
          </Link>
          <nav aria-label="Tools" className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" navigate={navigate} current={page?.tool === 'crop'} className="nav-link">
              Crop
            </Link>
            <Link to="/merge-label-pdf" navigate={navigate} current={page?.tool === 'merge'} className="nav-link">
              Merge
            </Link>
            <button
              type="button"
              className="btn-icon -mr-2"
              aria-label="Switch between light and dark"
              onClick={toggleTheme}
            >
              <Moon className="size-4 dark:hidden" />
              <Sun className="hidden size-4 dark:block" />
            </button>
          </nav>
        </div>
      </header>

      <div
        className={`mx-auto px-4 pb-16 sm:px-6 ${hasRails ? 'wide:grid wide:max-w-[94rem] wide:grid-cols-[10rem_minmax(0,1fr)_10rem] wide:gap-8' : ''}`}
      >
        {hasRails && (
          <div className="pt-5">
            <AdRail side="left" />
          </div>
        )}
        <main className="mx-auto w-full max-w-[67.5rem] min-w-0">
          {isTool ? (
            <ToolPage page={page} navigate={navigate}>
              {page.tool === 'crop' ? (
                <Cropper platform={page.platform} controls={controls} onAutomatic={() => navigate('/')} />
              ) : (
                <Merger />
              )}
            </ToolPage>
          ) : page ? (
            <div className="pt-10">
              <div className="mx-auto max-w-[45.5rem]">
                <h1 className="text-[1.75rem] font-semibold tracking-tight">{page.h1}</h1>
                <p className="mt-1 text-muted">{page.intro}</p>
              </div>
              <Article page={page} />
            </div>
          ) : (
            <div className="py-28 text-center">
              <h1 className="text-[1.75rem] font-semibold tracking-tight">Page not found</h1>
              <p className="mt-2 text-muted">This address does not exist.</p>
              <Link to="/" navigate={navigate} className="btn-primary mt-6">
                Open the label cropper
              </Link>
            </div>
          )}
        </main>
        {hasRails && (
          <div className="pt-5">
            <AdRail side="right" />
          </div>
        )}
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-[67.5rem] px-4 py-8 text-sm text-muted sm:px-6 wide:px-0">
          <nav aria-label="All pages" className="flex flex-wrap gap-x-5">
            {PAGES.map((item) => (
              <Link key={item.slug} to={item.slug} navigate={navigate} className="nav-link">
                {item.slug === '/' ? 'Label cropper' : item.tool === 'crop' ? `${item.name} label crop` : item.name}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line pt-5">
            <p>
              © {new Date().getFullYear()} EcomLabel Crop. A product of{' '}
              <a href="https://vitenest.com/" target="_blank" rel="noopener" className="credit">
                ViteNest
              </a>
              . Developed by{' '}
              <a href="https://viterank.com/" target="_blank" rel="noopener" className="credit">
                ViteRank
              </a>
              .
            </p>
            <p>Not connected to the marketplaces named here.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
