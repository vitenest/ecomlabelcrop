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
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Subtle decorative background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[420px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(37,99,235,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(59,130,246,0.18),transparent)]"
      />

      <Navbar onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />

      {/* Top Leaderboard Ad Slot */}
      <AdSlot slotId="top-leaderboard" format="leaderboard" className="relative z-10 pt-4" />

      <main className="relative z-10 pb-20 lg:pb-8">
        {/* Compact Hero */}
        <div className="mx-auto max-w-[1040px] px-4 pb-6 pt-6 text-center sm:px-6 sm:pt-8">
          <h1 className="bg-gradient-to-b from-slate-900 to-slate-700 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl lg:text-4xl dark:from-white dark:to-slate-300">
            {route.h1}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
            {route.subtitle}
          </p>
        </div>

        {/* 2-Step Interactive Workspace */}
        <LabelWorkspace
          selectedPlatform={route.platformId}
          onPlatformChange={handlePlatformChange}
        />

        {/* In-Content Ad Slot */}
        <AdSlot slotId="below-workspace" format="in-content" className="mt-8" />

        {/* On-Page SEO Content */}
        <SeoSections route={route} onNavigate={navigate} />

        {/* Footer Ad Slot */}
        <AdSlot slotId="footer-banner" format="footer" className="mb-4" />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-600 transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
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
