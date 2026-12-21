import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, LayoutGrid, Moon, Plus, Sun } from 'lucide-react';
import { AdRail, AdSpace, TopAd } from './components/AdSpace';
import { Cropper } from './components/Cropper';
import { CropPicture } from './components/CropPicture';
import { Logo } from './components/Logo';
import { MarketIcon } from './components/MarketIcon';
import { Merger } from './components/Merger';
import { PaperIcon } from './components/PaperIcon';
import { adsEnabled, loadAds } from './lib/ads';
import { loadGtm } from './lib/gtm';
import { PAGES, cropPages, pageAt, type Page } from './lib/pages';
import { PRESETS } from './lib/platforms';
import { scrollToElement } from './lib/scroll';
import { updateHead } from './lib/seo';
import { registerTools, type CropControls } from './lib/webmcp';

/** All the free tools of ViteNest, the parent company. Opens in a new tab. */
const MORE_TOOLS = 'https://vitenest.com/tools';

/** toTool: scroll to the tool once the page shows, instead of to the top. */
type Navigate = (slug: string, toTool?: boolean) => void;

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
  /** Scroll to the tool on the new page. */
  toTool?: boolean;
  children: ReactNode;
}

function Link({ to, navigate, className, current, toTool, children }: LinkProps) {
  function open(event: MouseEvent) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to, toTool);
  }
  return (
    <a href={to} onClick={open} className={className} aria-current={current ? 'page' : undefined}>
      {children}
    </a>
  );
}

function Texts({ page }: { page: Page }) {
  return (
    <div className="space-y-10">
      {page.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="heading">{section.heading}</h2>
          {section.paragraphs.map((text) => (
            <p key={text} className="mt-3 text-muted">
              {text}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

function Questions({ page }: { page: Page }) {
  return (
    <section>
      <h2 className="heading">Common questions</h2>
      <div className="mt-4 border-t-2 border-ink">
        {page.faqs.map(({ q, a }, i) => (
          <details key={q} className="group border-b border-line" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
              <h3 className="font-semibold">{q}</h3>
              <Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
            </summary>
            <p className="pr-9 pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** Brings the upload box into view and selects it, so Enter opens the file window. */
function showUpload() {
  const box = document.getElementById('upload');
  scrollToElement(box);
  box?.querySelector<HTMLInputElement>('input[type=file]')?.focus({ preventScroll: true });
}

function ToolPage({ page, navigate, children, open }: ToolPageProps) {
  return (
    <>
      <section className="overflow-x-clip bg-hero pb-12">
        <div className="wrap">
          <div className="mx-auto max-w-2xl pt-10 text-center sm:pt-14">
            <h1 className="display text-[1.75rem] leading-[1.1] text-balance sm:text-4xl">{page.h1}</h1>
            <p className="mt-2.5 text-lg leading-snug text-balance">{page.intro}</p>
          </div>
          {page.tool === 'crop' && (
            <nav aria-label="Marketplaces" className="mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-2">
              {cropPages.map((item) => (
                <Link
                  key={item.slug}
                  to={item.slug}
                  navigate={navigate}
                  current={item === page}
                  className="chip chip-tile"
                >
                  <MarketIcon id={item.platform} className="size-7" />
                  {item.name}
                </Link>
              ))}
            </nav>
          )}

          {page.tool === 'crop' && !open && (
            <div className="mt-6 text-center">
              <button type="button" className="btn-primary bg-pop text-[#111]" onClick={showUpload}>
                Crop label
                <ArrowDown className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Ads on all sides of the tool: these, and the rails beside the page. */}
          <TopAd className="pt-5" />
          <AdSpace place="above-tool" className="pt-5 [&>p]:text-ink" />
          <div
            id="upload"
            className={`scroll-mt-6 ${open ? 'mt-6 rounded-xl border border-line bg-surface p-4 sm:p-6' : 'mt-5'}`}
          >
            {children}
          </div>
          <AdSpace place="below-tool" className="pt-8 [&>p]:text-ink" />
        </div>
      </section>

      <div className="wrap">
        {page.steps && (
          <section className="grid items-center gap-x-14 gap-y-8 py-14 lg:grid-cols-2 lg:py-20">
            <CropPicture className="mx-auto w-full max-w-md" />
            <div>
              <h2 className="heading">{page.steps.heading}</h2>
              <ol className="mt-5 space-y-5">
                {page.steps.items.map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span className="display flex size-9 shrink-0 items-center justify-center rounded-sm bg-pop text-lg text-[#111]">
                      {i + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
        <AdSpace place="in-text" className="pb-14" />
      </div>

      {page.tool === 'crop' && (
        <section className="bg-well py-14 lg:py-16">
          <div className="wrap">
            <h2 className="heading text-center">Print on thermal 4×6, A6, A5 or A4</h2>
            <ul className="mt-9 grid grid-cols-3 gap-x-4 gap-y-10">
              {PRESETS.map((item) => (
                <li key={item.id} className="flex flex-col items-center text-center">
                  <span className="flex h-26 items-end sm:h-36">
                    <span className="contents sm:hidden">
                      <PaperIcon preset={item.id} scale={3} />
                    </span>
                    <span className="hidden sm:contents">
                      <PaperIcon preset={item.id} scale={4.6} />
                    </span>
                  </span>
                  <span className="display mt-5 text-lg leading-tight">{item.label}</span>
                  <span className="mt-1 text-sm text-muted">{item.hint}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ViteNest puts its "After the content" ad at the end of the article. */}
      <article className="wrap">
        <AdSpace place="before-questions" className="pt-14" />
        <div className="grid gap-x-16 gap-y-12 py-14 lg:grid-cols-2 lg:py-20">
          <Texts page={page} />
          {page.faqs.length > 0 && <Questions page={page} />}
        </div>
        <AdSpace place="page-end" className="pb-14" />
      </article>
    </>
  );
}

interface ToolPageProps {
  page: Page;
  navigate: Navigate;
  children: ReactNode;
  open: boolean;
}

/** The other free tools of ViteNest, shown above the footer on every page. */
function MoreTools() {
  return (
    <section aria-labelledby="more-tools" className="wrap py-14">
      <div className="relative overflow-hidden rounded-2xl bg-pop px-6 py-9 text-[#111] sm:px-10 sm:py-11">
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="more-tools" className="display text-2xl leading-tight sm:text-3xl">
              More free tools from ViteNest
            </h2>
            <p className="mt-2 leading-snug text-[#111]/75">
              EcomLabel Crop is part of the ViteNest family. Find more simple online tools for sellers and everyday work.
            </p>
          </div>
          <a
            href={MORE_TOOLS}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-13 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#111] px-6 font-bold text-white transition hover:opacity-85 md:self-auto"
          >
            Explore all ViteNest tools
            <ArrowUpRight className="size-5 text-pop" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer({ navigate }: { navigate: Navigate }) {
  const others = PAGES.filter((item) => item.tool !== 'crop');
  return (
    <footer className="bg-[#111] text-white">
      <div className="wrap grid gap-x-14 gap-y-10 py-14 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <Link to="/" navigate={navigate} className="inline-block">
            <Logo large />
          </Link>
          <p className="mt-5 max-w-sm text-lg leading-snug text-white/70">
            Your PDFs are cropped on your own device. Nothing is uploaded or stored.
          </p>
          <div className="mt-8 max-w-sm">
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">ViteNest</h2>
            <p className="mt-3 leading-snug text-white/70">EcomLabel Crop is part of the ViteNest family of free tools.</p>
            <a
              href={MORE_TOOLS}
              target="_blank"
              rel="noopener"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 font-semibold text-white transition-colors hover:border-pop hover:text-pop"
            >
              Explore more tools
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav aria-label="All pages" className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
          <ul className="col-span-2 sm:columns-2 sm:gap-x-10 max-sm:columns-2">
            {cropPages.map((item) => (
              <li key={item.slug}>
                <Link to={item.slug} navigate={navigate} className="foot-link">
                  {item.slug === '/' ? 'Label cropper' : `${item.name} label crop`}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="max-sm:col-span-2 max-sm:columns-2">
            {others.map((item) => (
              <li key={item.slug}>
                <Link to={item.slug} navigate={navigate} className="foot-link">
                  {item.name}
                </Link>
              </li>
            ))}
            <li>
              <a href="https://vitenest.com/contact" className="foot-link">
                Contact us
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-white/20 py-6 text-sm text-white/70">
          <p>
            © {new Date().getFullYear()} EcomLabel Crop. A product of{' '}
            <a href="https://vitenest.com/" target="_blank" rel="noopener" className="credit">
              ViteNest
            </a>
            .
          </p>
          <p>
            Developed by{' '}
            <a href="https://viterank.com/" target="_blank" rel="noopener" className="credit">
              ViteRank
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function App({ path: firstPath }: { path: string }) {
  const [path, setPath] = useState(firstPath);
  const [open, setOpen] = useState(false);
  const controls = useRef<CropControls | null>(null);
  const page = pageAt(path);

  // Counts the requests to scroll to the tool, so a second click on the same page scrolls again.
  const [toolRequests, setToolRequests] = useState(0);

  function navigate(slug: string, toTool = false) {
    if (slug !== window.location.pathname) window.history.pushState(null, '', slug);
    setPath(slug);
    window.scrollTo(0, 0);
    if (toTool) setToolRequests((n) => n + 1);
  }

  // The page opens at the top, so the heading and the ad there are seen, then glides down to the tool.
  // Stops if the visitor scrolls on their own in the meantime.
  useEffect(() => {
    if (!toolRequests) return;
    const timer = window.setTimeout(() => scrollToElement(document.getElementById('upload')), 900);
    const stop = () => window.clearTimeout(timer);
    const options = { once: true, passive: true } as const;
    window.addEventListener('wheel', stop, options);
    window.addEventListener('touchstart', stop, options);
    window.addEventListener('keydown', stop, options);
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [toolRequests]);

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
      {/* In a section, ViteNest does not put its "Top of the page" ad under the header. See TopAd. */}
      <section>
        <header role="banner" className="border-b border-line bg-surface">
          <div className="wrap flex items-center justify-between gap-3 py-3 sm:py-4">
            <Link to="/" navigate={navigate} className="flex shrink-0">
              <Logo />
            </Link>
            <div className="flex items-center gap-1 max-sm:-mr-2 sm:gap-3">
              <nav aria-label="Tools" className="grid grid-cols-2 rounded-lg bg-well p-1">
                <Link to="/" navigate={navigate} current={page?.tool === 'crop'} className="nav-link">
                  Crop
                </Link>
                <Link
                  to="/merge-label-pdf"
                  navigate={navigate}
                  current={page?.tool === 'merge'}
                  toTool
                  className="nav-link"
                >
                  Merge
                </Link>
              </nav>
              <a
                href={MORE_TOOLS}
                target="_blank"
                rel="noopener"
                aria-label="More tools from ViteNest (opens in a new tab)"
                className="inline-flex size-10 items-center justify-center gap-1.5 rounded-lg bg-pop font-semibold text-[#111] transition hover:brightness-95 md:w-auto md:px-4"
              >
                <LayoutGrid className="size-5 md:hidden" aria-hidden="true" />
                <span className="max-md:hidden">More tools</span>
                <ArrowUpRight className="size-4 max-md:hidden" aria-hidden="true" />
              </a>
              <button
                type="button"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-ink/10"
                aria-label="Switch between light and dark"
                onClick={toggleTheme}
              >
                <Moon className="size-5 dark:hidden" />
                <Sun className="hidden size-5 dark:block" />
              </button>
            </div>
          </div>
        </header>
      </section>

      <div className="relative" data-rails={hasRails || undefined}>
        {hasRails && <AdRail side="left" />}
        <main className="contents">
          {isTool ? (
            <ToolPage page={page} navigate={navigate} open={open}>
              {page.tool === 'crop' ? (
                <Cropper
                  platform={page.platform}
                  controls={controls}
                  onAutomatic={() => navigate('/')}
                  onMerge={() => navigate('/merge-label-pdf', true)}
                  onOpen={setOpen}
                />
              ) : (
                <Merger onOpen={setOpen} />
              )}
            </ToolPage>
          ) : page ? (
            <>
              <div className="bg-hero py-12">
                <div className="wrap">
                  <h1 className="display text-4xl">{page.h1}</h1>
                  <p className="mt-3 text-lg">{page.intro}</p>
                </div>
              </div>
              <div className="wrap pt-5">
                <TopAd />
              </div>
              <article className="wrap py-14">
                <div className="max-w-2xl">
                  <Texts page={page} />
                </div>
              </article>
            </>
          ) : (
            <div className="bg-hero px-4 py-28 text-center">
              <h1 className="display text-4xl">Page not found</h1>
              <p className="mt-3 text-lg">This address does not exist.</p>
              <Link to="/" navigate={navigate} className="btn-primary mt-7">
                Open the label cropper
              </Link>
            </div>
          )}
        </main>
        {hasRails && <AdRail side="right" />}
      </div>

      <MoreTools />
      <Footer navigate={navigate} />
    </>
  );
}
