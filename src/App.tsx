import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { LabelWorkspace } from './components/LabelWorkspace';
import { SeoSections } from './components/SeoSections';
import { AdSlot } from './components/AdSlot';
import { getRouteByPlatform, getRouteBySlug } from './lib/toolRoutes';
import { registerWebMcpTools } from './lib/webmcp';
import type { PlatformId } from './lib/platforms';

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
        try {
          localStorage.setItem('ecomlabel-theme', next);
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  }

  const route = getRouteBySlug(pathname);

  function navigate(slug: string) {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== slug) {
      window.history.pushState({}, '', slug);
      setPathname(slug);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePlatformChange(platformId: PlatformId) {
    const targetRoute = getRouteByPlatform(platformId);
    if (typeof window !== 'undefined' && window.location.pathname !== targetRoute.slug) {
      window.history.pushState({}, '', targetRoute.slug);
      setPathname(targetRoute.slug);
    }
  }

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    registerWebMcpTools(handlePlatformChange);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update document head & JSON-LD schema dynamically per route
  useEffect(() => {
    document.title = route.title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', route.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    const fullUrl = `https://vitenest.com/ecomlabelcrop${route.slug === '/' ? '/' : route.slug}`;
    if (canonical) canonical.setAttribute('href', fullUrl);

    const schemaEl = document.getElementById('dynamic-schema');
    if (schemaEl) {
      const schema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['WebApplication', 'SoftwareApplication'],
            name: `EcomLabel Crop${route.slug === '/' ? '' : ` – ${route.navLabel}`}`,
            url: fullUrl,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            description: route.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
            },
            publisher: {
              '@type': 'Organization',
              name: 'ViteNest',
              url: 'https://vitenest.com',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://vitenest.com/ecomlabelcrop/',
              },
              ...(route.slug !== '/'
                ? [
                    {
                      '@type': 'ListItem',
                      position: 2,
                      name: `${route.navLabel} Label Cropper`,
                      item: fullUrl,
                    },
                  ]
                : []),
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: route.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.a,
              },
            })),
          },
        ],
      };
      schemaEl.textContent = JSON.stringify(schema);
    }
  }, [route]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#070B14] dark:text-slate-100">
      {/* Architectural grid + ambient dual-tone glow */}
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none fixed inset-0 z-0 [mask-image:radial-gradient(ellipse_85%_65%_at_50%_0%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(37,99,235,0.14),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(59,130,246,0.22),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-0 top-24 z-0 h-[360px] w-[360px] rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
      />

      <Navbar onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />

      <main className="relative z-10 pb-20 lg:pb-12">
        {/* Hero */}
        <section className="mx-auto max-w-[1040px] px-4 pb-8 pt-8 text-center sm:px-6 sm:pt-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-xs backdrop-blur-sm dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            100% Client-Side • Zero Server Uploads • Instant PDF Processing
          </div>

          <h1 className="mx-auto max-w-3xl bg-gradient-to-b from-slate-950 via-slate-800 to-slate-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl lg:text-5xl dark:from-white dark:via-slate-100 dark:to-slate-400">
            {route.h1}
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            {route.subtitle}
          </p>

          {/* Feature Highlights */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              Thermal 4×6&quot; &amp; A4 (2-in-1 / 4-in-1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              Merge &amp; Rotate Multi-PDFs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              9+ Indian Marketplaces
            </span>
          </div>
        </section>

        {/* Interactive Workspace */}
        <LabelWorkspace
          selectedPlatform={route.platformId}
          onPlatformChange={handlePlatformChange}
        />

        {/* In-Content Ad Slot */}
        <AdSlot slotId="below-workspace" format="in-content" className="mt-10" />

        {/* On-Page SEO Content */}
        <SeoSections route={route} onNavigate={navigate} />

        {/* Footer Ad Slot */}
        <AdSlot slotId="footer-banner" format="footer" className="mb-4" />
      </main>

      <footer className="relative z-10 border-t border-slate-200/80 bg-white/80 py-8 text-center text-sm text-slate-600 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-950/80 dark:text-slate-400">
        <div className="mx-auto max-w-[1040px] space-y-1.5 px-4 sm:px-6">
          <p>
            © {new Date().getFullYear()} EcomLabel Crop • Powered by{' '}
            <a
              href="https://vitenest.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              ViteNest
            </a>
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            All PDFs are processed locally in your browser. Zero server uploads.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
