import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import { AdSpace } from './components/AdSpace';
import { Cropper } from './components/Cropper';
import { Merger } from './components/Merger';
import { PlatformIcon } from './components/PlatformIcon';
import { loadAds } from './lib/ads';
import { PAGES, cropPages, pageAt, type Page } from './lib/pages';
import { NAME, updateHead } from './lib/seo';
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
  return (
    <article className="min-w-0 max-w-2xl flex-1">
      {page.steps && (
        <section className="mb-12">
          <h2 className="heading">{page.steps.heading}</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 marker:text-muted">
            {page.steps.items.map((step) => (
              <li key={step} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}
      {page.sections.map((section, i) => (
        <Fragment key={section.heading}>
          <section className="mb-12">
            <h2 className="heading">{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-3">
                {text}
              </p>
            ))}
          </section>
          {i === 0 && page.tool !== 'none' && <AdSpace slot="in-content" className="mb-12" />}
        </Fragment>
      ))}
      {page.faqs.length > 0 && (
        <section>
          <h2 className="heading">Common questions</h2>
          {page.faqs.map(({ q, a }) => (
            <div key={q} className="mt-5">
              <h3 className="font-semibold">{q}</h3>
              <p className="mt-1 text-muted">{a}</p>
            </div>
          ))}
        </section>
      )}
    </article>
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

  return (
    <>
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link to="/" navigate={navigate} className="flex items-center gap-2.5 font-semibold">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          {NAME}
        </Link>
        <nav aria-label="Tools" className="ml-auto flex items-center gap-5 text-sm">
          <Link to="/" navigate={navigate} current={page?.tool === 'crop'} className="nav-link">
            Crop
          </Link>
          <Link to="/merge-label-pdf" navigate={navigate} current={page?.tool === 'merge'} className="nav-link">
            Merge
          </Link>
          <button type="button" className="btn-icon" aria-label="Switch between light and dark" onClick={toggleTheme}>
            <Moon className="size-4 dark:hidden" />
            <Sun className="hidden size-4 dark:block" />
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {!page ? (
          <div className="py-24 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
            <p className="mt-3 text-muted">This address does not exist. The label cropper is one click away.</p>
            <Link to="/" navigate={navigate} className="btn-primary mt-6">
              Open the label cropper
            </Link>
          </div>
        ) : (
          <>
            <div className="pb-6 pt-6 sm:pt-10">
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{page.h1}</h1>
              <p className="mt-2 max-w-2xl text-lg text-muted">{page.intro}</p>
            </div>

            {page.tool === 'crop' && (
              <nav aria-label="Marketplaces" className="no-scrollbar -mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 lg:flex-wrap">
                {cropPages.map((item) => (
                  <Link key={item.slug} to={item.slug} navigate={navigate} current={item === page} className="chip">
                    <PlatformIcon platformId={item.platform} className="size-5" />
                    {item.name}
                  </Link>
                ))}
              </nav>
            )}

            {page.tool === 'crop' && (
              <Cropper platform={page.platform} controls={controls} onAutomatic={() => navigate('/')} />
            )}
            {page.tool === 'merge' && <Merger />}

            {page.tool !== 'none' && (
              <>
                <AdSpace slot="below-tool" className="mt-12" />
                <AdSpace slot="below-tool-mobile" className="mt-12" />
              </>
            )}

            <div className={`flex justify-between gap-12 ${page.tool === 'none' ? 'mt-4' : 'mt-16'}`}>
              <Article page={page} />
              {page.tool !== 'none' && <AdSpace slot="sidebar" className="sticky top-6 self-start" />}
            </div>

            {page.tool !== 'none' && (
              <>
                <AdSpace slot="footer" className="mt-16" />
                <AdSpace slot="footer-mobile" className="mt-16" />
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
          <nav aria-label="All pages" className="flex flex-wrap gap-x-5 gap-y-2">
            {PAGES.map((item) => (
              <Link key={item.slug} to={item.slug} navigate={navigate} className="nav-link">
                {item.tool === 'crop' && item.slug !== '/' ? `${item.name} label crop` : item.slug === '/' ? 'Label cropper' : item.name}
              </Link>
            ))}
          </nav>
          <p className="mt-6">
            Made by{' '}
            <a href="https://vitenest.com/" className="underline">
              ViteNest
            </a>
            . Not connected to the marketplaces named here.
          </p>
        </div>
      </footer>
    </>
  );
}
