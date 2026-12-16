import { CheckCircle2, ArrowUpRight } from 'lucide-react';
import { TOOL_ROUTES, type ToolRouteConfig } from '../lib/toolRoutes';
import { AdSlot } from './AdSlot';
import { PlatformIcon } from './PlatformIcon';

interface SeoSectionsProps {
  route: ToolRouteConfig;
  onNavigate: (slug: string) => void;
}

export function SeoSections({ route, onNavigate }: SeoSectionsProps) {
  return (
    <div className="mx-auto max-w-[1040px] space-y-12 px-4 py-10 sm:px-6">
      {/* About the Tool (GEO-optimized concise, factual summary) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900/80">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          About {route.navLabel === 'All Platforms' ? 'EcomLabel Crop' : `${route.navLabel} Label Cropper`}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {route.about}
        </p>

        <h3 className="mt-6 text-base font-semibold text-slate-900 dark:text-white">
          Key Features
        </h3>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {route.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Supported Marketplaces (Internal SEO Links to Dedicated Tool Pages) */}
      <section id="supported-platforms" className="scroll-mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Supported Marketplaces &amp; Dedicated Tools
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Open a dedicated label cropper pre-calibrated for your Indian e-commerce marketplace.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_ROUTES.filter((r) => r.slug !== '/').map((item) => {
            const isCurrent = item.slug === route.slug;
            return (
              <a
                key={item.slug}
                href={item.slug}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.slug);
                }}
                className={`group flex items-center justify-between rounded-xl border p-4 transition-all hover:-translate-y-0.5 ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-50/70 shadow-xs dark:border-blue-500/70 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <PlatformIcon platformId={item.platformId} className="h-7 w-7 shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.navLabel} Label Cropper
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      4x6&quot; Thermal &amp; A4 (2-in-1 / 4-in-1)
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
              </a>
            );
          })}
        </div>
      </section>

      {/* How to Crop Shipping Labels in 3 Steps */}
      <section id="how-it-works" className="scroll-mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          How to Crop Shipping Labels in 3 Steps
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Select Platform & Size',
              desc: 'Keep Auto-Detect on or pick your marketplace. Choose 4x6" Thermal or A4 (4-up / 2-up).',
            },
            {
              step: '02',
              title: 'Drop Your Label PDFs',
              desc: 'Drag and drop single or multi-page bulk PDFs. Everything stays 100% in your browser.',
            },
            {
              step: '03',
              title: 'Preview & Download',
              desc: 'Verify the live crop preview, adjust rotation or padding if needed, and download your print-ready PDF.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#E5E7EB] bg-white p-5"
            >
              <span className="inline-flex h-7 items-center rounded-md bg-[#EFF6FF] px-2.5 text-xs font-bold text-[#1D4ED8]">
                Step {item.step}
              </span>
              <h3 className="mt-3 text-base font-semibold text-[#111827]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Mid-page Ad Slot */}
      <AdSlot slotId="mid-content-banner" format="in-content" className="px-0 sm:px-0" />

      {/* Frequently Asked Questions */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          Frequently Asked Questions
        </h2>
        <div className="mt-5 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {route.faqs.map((faq) => (
            <div key={faq.q} className="p-5">
              <h3 className="flex items-start gap-2 text-base font-semibold text-[#111827]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{faq.q}</span>
              </h3>
              <p className="mt-1.5 pl-6 text-sm leading-relaxed text-[#6B7280]">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
