import { Navbar } from './components/Navbar';
import { LabelWorkspace } from './components/LabelWorkspace';
import { SeoSections } from './components/SeoSections';

export function App() {
  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#111827]">
      <Navbar />

      <main className="pb-20 lg:pb-8">
        {/* Compact Hero */}
        <div className="mx-auto max-w-[1040px] px-4 pb-6 pt-8 text-center sm:px-6 sm:pt-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
            Free E-commerce Shipping Label Cropper for Indian Sellers
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Auto-crop Flipkart, Meesho, Amazon, Myntra, Ajio &amp; JioMart PDF labels for 4x6&quot; thermal printers or A4 sheets in seconds.
          </p>
        </div>

        {/* 2-Step Interactive Workspace */}
        <LabelWorkspace />

        {/* On-Page SEO Content */}
        <SeoSections />
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white py-8 text-center text-sm text-[#6B7280]">
        <div className="mx-auto max-w-[1040px] space-y-1.5 px-4 sm:px-6">
          <p>
            © {new Date().getFullYear()} ViteNest LabelCrop • A product of{' '}
            <a
              href="https://vitenest.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              ViteNest
            </a>
          </p>
          <p className="text-xs text-[#9CA3AF]">
            All PDFs are processed locally in your browser. Zero server uploads.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
