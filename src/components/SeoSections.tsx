import { CheckCircle2, FileText, Layers, Shield, Zap } from 'lucide-react';

export function SeoSections() {
  return (
    <div className="mx-auto max-w-[1040px] space-y-16 px-4 py-14 sm:px-6">
      {/* Supported Marketplaces */}
      <section id="supported-platforms" className="scroll-mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          Supported Marketplaces
        </h2>
        <p className="mt-2 text-sm text-[#6B7280]">
          Pre-calibrated crop presets for every major Indian e-commerce marketplace and courier label format.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-base font-semibold text-[#111827]">
              Flipkart Label Cropper
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
              Automatically strips the tax invoice half from Flipkart Seller Hub PDFs and formats Ekart labels for 4x6&quot; thermal printers.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-base font-semibold text-[#111827]">
              Meesho Label Cropper
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
              Crops Meesho &amp; Valmo shipping labels cleanly in bulk, removing unnecessary order summary space in one click.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-base font-semibold text-[#111827]">
              Amazon Label Cropper
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
              Extracts Amazon Seller Central &amp; ATSPL shipping labels into crisp 4x6&quot; thermal or 4-up A4 sheets.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-base font-semibold text-[#111827]">
              Myntra, Ajio, JioMart &amp; More
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
              Built-in presets for Myntra, Ajio, JioMart, Snapdeal, and GlowRoad, plus a Custom crop box for any courier.
            </p>
          </div>
        </div>
      </section>

      {/* How to Crop Shipping Labels in 3 Steps */}
      <section id="how-it-works" className="scroll-mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          How to Crop Shipping Labels in 3 Steps
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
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

      {/* Key Features */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          Key Features
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Shield,
              title: '100% Client-Side Privacy',
              desc: 'Zero server uploads. Customer names, addresses, and order details never leave your device.',
            },
            {
              icon: Zap,
              title: 'Instant Bulk Processing',
              desc: 'Crop dozens of multi-page shipping label PDFs in seconds with zero daily limits.',
            },
            {
              icon: Layers,
              title: 'Thermal & A4 Presets',
              desc: 'Export directly to 4x6" thermal rolls or pack 4 labels per A4 sheet to save paper.',
            },
            {
              icon: FileText,
              title: 'Invoice Auto-Removal',
              desc: 'Automatically separates the shipping label from the tax invoice half on every page.',
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-xl border border-[#E5E7EB] bg-white p-5"
            >
              <feat.icon className="h-5 w-5 text-[#2563EB]" />
              <h3 className="mt-3 text-base font-semibold text-[#111827]">
                {feat.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {[
            {
              q: 'Is ViteNest LabelCrop free and safe for my customer data?',
              a: 'Yes. ViteNest LabelCrop is 100% free and processes every PDF locally inside your browser. Zero files or customer addresses are uploaded to any server.',
            },
            {
              q: 'Which Indian e-commerce platforms are supported?',
              a: 'It supports Flipkart, Meesho, Amazon India, Myntra, Ajio, JioMart, Snapdeal, GlowRoad, plus a Custom manual crop mode for any other courier or marketplace.',
            },
            {
              q: 'Can I crop bulk multi-page shipping label PDFs at once?',
              a: 'Yes. You can drop multiple PDF files or multi-page bulk label PDFs, automatically remove the invoice half, and download a single ready-to-print 4x6 thermal or A4 sheet PDF.',
            },
            {
              q: 'What printer sizes are supported?',
              a: 'You can output to standard 4x6 inch thermal shipping labels or A4 sheets arranged in 4-up or 2-up grids for regular laser and inkjet printers.',
            },
          ].map((faq) => (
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
