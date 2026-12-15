import type { PlatformId } from './platforms';

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolRouteConfig {
  slug: string;
  platformId: PlatformId;
  navLabel: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  about: string;
  features: string[];
  faqs: ToolFaq[];
}

export const TOOL_ROUTES: ToolRouteConfig[] = [
  {
    slug: '/',
    platformId: 'auto',
    navLabel: 'All Platforms',
    title: 'Free E-commerce Label Cropper India – Flipkart, Meesho, Amazon',
    description:
      'Crop & resize PDF shipping labels for Flipkart, Meesho, Amazon, Myntra, Ajio & JioMart in seconds. Free bulk 4x6 thermal label cropper for Indian sellers.',
    h1: 'Free E-commerce Shipping Label Cropper for Indian Sellers',
    subtitle:
      'Auto-crop Flipkart, Meesho, Amazon, Myntra, Ajio & JioMart PDF labels for 4x6" thermal printers or A4 sheets in seconds.',
    about:
      'EcomLabel Crop is a free, browser-based PDF shipping label cropper built for Indian e-commerce sellers. It automatically detects marketplace label formats, removes the tax invoice half, and exports print-ready 4x6 inch thermal or A4 multi-up PDFs with zero server uploads.',
    features: [
      'Automatic marketplace detection across Flipkart, Meesho, Amazon, Myntra, Ajio, JioMart, Snapdeal, and GlowRoad',
      'One-click invoice removal to keep only the thermal shipping label',
      'Bulk multi-page PDF processing with 4x6" thermal and A4 (4-up / 2-up) layouts',
      '100% client-side execution in your browser for complete customer data privacy',
    ],
    faqs: [
      {
        q: 'Is EcomLabel Crop free and safe for my customer data?',
        a: 'Yes. EcomLabel Crop is 100% free and processes every PDF locally inside your browser. Zero files or customer addresses are uploaded to any server.',
      },
      {
        q: 'Which Indian e-commerce platforms are supported?',
        a: 'It supports Flipkart, Meesho, Amazon India, Myntra, Ajio, JioMart, Snapdeal, GlowRoad, plus a Custom manual crop mode for any other courier or marketplace.',
      },
      {
        q: 'Can I crop bulk multi-page shipping label PDFs at once?',
        a: 'Yes. You can drop multiple PDF files or multi-page bulk label PDFs, automatically remove the invoice half, and download a single ready-to-print 4x6 thermal or A4 sheet PDF.',
      },
    ],
  },
  {
    slug: '/flipkart-label-cropper',
    platformId: 'flipkart',
    navLabel: 'Flipkart',
    title: 'Flipkart Label Cropper – Free 4x6 Thermal PDF Cropper for Sellers',
    description:
      'Crop Flipkart Seller Hub & Ekart shipping label PDFs to 4x6 thermal or A4 4-up sheets. Automatically remove the tax invoice half in seconds.',
    h1: 'Flipkart Shipping Label Cropper (4x6 Thermal & A4)',
    subtitle:
      'Instantly strip the tax invoice from Flipkart Seller Hub PDFs and format Ekart labels for 4x6" thermal printers.',
    about:
      'The Flipkart Label Cropper by EcomLabel Crop is calibrated for Flipkart Seller Hub and Ekart Logistics PDFs. It isolates the top shipping label, removes the bottom tax invoice, and formats bulk order PDFs into 4x6 inch thermal rolls or 4-up A4 sheets.',
    features: [
      'Pre-calibrated for Flipkart Seller Hub & Ekart Logistics label dimensions',
      'Automatic tax invoice removal on every page of bulk Flipkart PDFs',
      'Supports 4x6" thermal printers (TSC, Zebra, TVS, Brother) and A4 4-up sheets',
      'Zero server uploads — customer addresses stay 100% private on your device',
    ],
    faqs: [
      {
        q: 'How do I crop Flipkart shipping labels for a 4x6 thermal printer?',
        a: 'Upload your Flipkart Seller Hub PDF, keep "Remove Invoice / Keep Only Label" enabled, select Thermal Printer (4x6"), and click Download Cropped PDF.',
      },
      {
        q: 'Does it work with bulk Flipkart multi-page PDFs?',
        a: 'Yes. Every page in a bulk Flipkart label PDF is cropped identically and merged into a single print-ready file.',
      },
      {
        q: 'Can I print 4 Flipkart labels on one A4 sheet?',
        a: 'Yes. Select the A4 Sheet (4-up) preset to arrange 4 cropped Flipkart labels per A4 page.',
      },
    ],
  },
  {
    slug: '/meesho-label-cropper',
    platformId: 'meesho',
    navLabel: 'Meesho',
    title: 'Meesho Label Cropper – Free Bulk 4x6 Thermal PDF Cropper',
    description:
      'Crop Meesho & Valmo shipping labels in bulk for 4x6 thermal printers or A4 sheets. Free, fast, and 100% private client-side PDF tool.',
    h1: 'Meesho Shipping Label Cropper for Bulk Orders',
    subtitle:
      'Crop Meesho & Valmo shipping label PDFs cleanly in bulk, removing extra whitespace and invoice halves in one click.',
    about:
      'EcomLabel Crop Meesho Label Cropper is built for Meesho suppliers handling high daily order volumes. It trims Meesho and Valmo PDFs to the exact shipping label area and outputs crisp 4x6 thermal or A4 multi-up PDFs.',
    features: [
      'Calibrated for Meesho Supplier Panel & Valmo courier label PDFs',
      'Bulk multi-file and multi-page cropping in seconds',
      '4x6" thermal roll and A4 (4-up / 2-up) paper-saving presets',
      '90° rotation and 0–10px margin padding controls',
    ],
    faqs: [
      {
        q: 'How do I crop Meesho shipping labels in bulk?',
        a: 'Drop your downloaded Meesho label PDFs into the workspace, choose 4x6" Thermal or A4 4-up, and download the cropped PDF immediately.',
      },
      {
        q: 'Does it support Valmo labels from Meesho?',
        a: 'Yes, Meesho and Valmo shipping label layouts are automatically detected and cropped cleanly.',
      },
      {
        q: 'Is there any daily limit on Meesho label cropping?',
        a: 'No. Because all processing runs locally in your browser, you can crop unlimited Meesho labels for free.',
      },
    ],
  },
  {
    slug: '/amazon-label-cropper',
    platformId: 'amazon',
    navLabel: 'Amazon',
    title: 'Amazon Label Cropper India – 4x6 Thermal & A4 PDF Cropper',
    description:
      'Crop Amazon Seller Central & ATSPL shipping labels to 4x6 thermal or A4 sheets. Free client-side PDF label cropper for Amazon India sellers.',
    h1: 'Amazon India Shipping Label Cropper',
    subtitle:
      'Extract Amazon Seller Central & ATSPL shipping labels into crisp 4x6" thermal or 4-up A4 sheets.',
    about:
      'The Amazon Label Cropper formats Amazon.in Seller Central and Amazon Transportation Services (ATSPL) shipping label PDFs for thermal and laser printers, saving paper and speeding up warehouse dispatch.',
    features: [
      'Optimized for Amazon Seller Central & ATSPL shipping label PDFs',
      'Removes unnecessary invoice/packing slip space when enabled',
      'Outputs standard 4x6" thermal labels or 4-up / 2-up A4 sheets',
      '100% browser-based with zero data uploaded to external servers',
    ],
    faqs: [
      {
        q: 'Can I crop Amazon Easy Ship and Self-Ship labels?',
        a: 'Yes. Both Amazon Easy Ship (ATSPL) and Self-Ship PDF labels can be cropped to 4x6" thermal or A4 sheets.',
      },
      {
        q: 'How do I rotate an Amazon label if it prints sideways?',
        a: 'Use the Rotate 90° button in the right-hand sidebar before downloading your cropped PDF.',
      },
      {
        q: 'Is my Amazon customer order data safe?',
        a: 'Yes. All PDF cropping happens locally in your browser; no files ever leave your computer.',
      },
    ],
  },
  {
    slug: '/myntra-label-cropper',
    platformId: 'myntra',
    navLabel: 'Myntra',
    title: 'Myntra Label Cropper – Free 4x6 Thermal Shipping Label Tool',
    description:
      'Crop Myntra Partner Portal shipping label PDFs for 4x6 thermal printers and A4 sheets. Fast, free, and private.',
    h1: 'Myntra Shipping Label Cropper',
    subtitle:
      'Convert Myntra Partner Portal PDFs into clean 4x6" thermal or A4 multi-up shipping labels.',
    about:
      'EcomLabel Crop Myntra Label Cropper helps Myntra fashion and lifestyle sellers convert partner portal shipping PDFs into ready-to-print 4x6 thermal labels or A4 sheets.',
    features: [
      'Pre-set crop coordinates for Myntra Partner Portal shipping PDFs',
      'Supports 4x6" thermal printers and A4 4-up / 2-up layouts',
      'Bulk multi-page PDF support with live canvas preview',
      '100% free and private client-side processing',
    ],
    faqs: [
      {
        q: 'Does it work with Myntra PPMP and omni-channel labels?',
        a: 'Yes, you can use the Myntra preset or switch to Custom mode for any specialized Myntra warehouse layout.',
      },
      {
        q: 'What thermal printer size does it output?',
        a: 'It outputs standard 4x6 inch (288x432 pt) thermal label PDFs compatible with all major thermal printers.',
      },
    ],
  },
  {
    slug: '/ajio-label-cropper',
    platformId: 'ajio',
    navLabel: 'Ajio',
    title: 'Ajio Label Cropper – Free 4x6 Thermal & A4 PDF Cropper',
    description:
      'Crop Ajio & Reliance Retail shipping label PDFs to 4x6 thermal or A4 4-up sheets in seconds. 100% free and browser-based.',
    h1: 'Ajio Shipping Label Cropper',
    subtitle:
      'Format Ajio Seller & Reliance Retail shipping labels for 4x6" thermal printers or A4 sheets.',
    about:
      'The Ajio Label Cropper streamlines dispatch for Ajio Business and Reliance Retail sellers by cropping A4-sized portal PDFs into compact 4x6 thermal or 4-up A4 labels.',
    features: [
      'Tailored for Ajio Seller Portal & Reliance Retail shipping PDFs',
      'Instant invoice removal and 4x6" thermal resizing',
      'Adjustable margin padding (0–10px) and 90° rotation',
      'Zero server uploads — runs 100% in your browser',
    ],
    faqs: [
      {
        q: 'Can I crop bulk Ajio orders at once?',
        a: 'Yes, drop multiple Ajio PDF files or multi-page PDFs and download a single combined print-ready PDF.',
      },
      {
        q: 'Is Ajio Label Cropper free?',
        a: 'Yes, it is completely free with no sign-up or watermarks.',
      },
    ],
  },
  {
    slug: '/jiomart-label-cropper',
    platformId: 'jiomart',
    navLabel: 'JioMart',
    title: 'JioMart Label Cropper – Free 4x6 Thermal PDF Label Cropper',
    description:
      'Crop JioMart Seller Central shipping label PDFs to 4x6 thermal or A4 sheets. Fast, free, and 100% private.',
    h1: 'JioMart Shipping Label Cropper',
    subtitle:
      'Crop JioMart Seller Central PDFs into clean 4x6" thermal or A4 4-up shipping labels.',
    about:
      'EcomLabel Crop JioMart Label Cropper converts JioMart Seller Central shipping PDFs into thermal-ready 4x6 inch labels or paper-saving A4 4-up sheets.',
    features: [
      'Calibrated for JioMart Seller Central shipping label layouts',
      '4x6" thermal and A4 (4-up / 2-up) output presets',
      'Live preview with page-by-page navigation',
      'Private client-side processing with zero uploads',
    ],
    faqs: [
      {
        q: 'How do I print JioMart labels on a 4x6 thermal printer?',
        a: 'Upload your JioMart PDF, select Thermal Printer (4x6"), and download the cropped PDF.',
      },
      {
        q: 'Can I adjust the crop area if my JioMart label has a custom layout?',
        a: 'Yes, switch to the Custom tab anytime to fine-tune the exact crop box.',
      },
    ],
  },
  {
    slug: '/snapdeal-label-cropper',
    platformId: 'snapdeal',
    navLabel: 'Snapdeal',
    title: 'Snapdeal Label Cropper – Free 4x6 Thermal Shipping Label Tool',
    description:
      'Crop Snapdeal Seller Panel shipping label PDFs to 4x6 thermal or A4 sheets in seconds. Free and private.',
    h1: 'Snapdeal Shipping Label Cropper',
    subtitle:
      'Convert Snapdeal Seller Panel PDFs into print-ready 4x6" thermal or A4 multi-up labels.',
    about:
      'The Snapdeal Label Cropper helps Snapdeal sellers quickly extract shipping labels from Seller Panel PDFs and format them for 4x6 thermal or A4 printers.',
    features: [
      'Pre-configured for Snapdeal Seller Panel shipping PDFs',
      'One-click invoice removal and bulk page processing',
      '4x6" thermal and A4 4-up / 2-up presets',
      '100% browser-based privacy',
    ],
    faqs: [
      {
        q: 'Does it work with Snapdeal bulk manifest PDFs?',
        a: 'Yes, multi-page Snapdeal PDFs are cropped page by page into a single output PDF.',
      },
    ],
  },
  {
    slug: '/glowroad-label-cropper',
    platformId: 'glowroad',
    navLabel: 'GlowRoad',
    title: 'GlowRoad Label Cropper – Free 4x6 Thermal PDF Cropper',
    description:
      'Crop GlowRoad supplier shipping label PDFs for 4x6 thermal printers or A4 sheets. Free, fast, and 100% client-side.',
    h1: 'GlowRoad Shipping Label Cropper',
    subtitle:
      'Crop GlowRoad supplier shipping label PDFs cleanly for 4x6" thermal or A4 printing.',
    about:
      'EcomLabel Crop GlowRoad Label Cropper formats GlowRoad supplier shipping PDFs into 4x6 inch thermal labels or A4 4-up sheets without uploading any data.',
    features: [
      'Calibrated for GlowRoad supplier shipping label PDFs',
      'Bulk multi-page cropping with live preview',
      '4x6" thermal and A4 4-up / 2-up presets',
      '100% free and private in your browser',
    ],
    faqs: [
      {
        q: 'Can I use GlowRoad Label Cropper on mobile?',
        a: 'Yes, the workspace is fully responsive on mobile and desktop browsers.',
      },
    ],
  },
  {
    slug: '/custom-label-cropper',
    platformId: 'custom',
    navLabel: 'Custom',
    title: 'Custom PDF Label Cropper – Manual 4x6 Thermal & A4 Cropper',
    description:
      'Manually crop any courier or e-commerce shipping label PDF (Delhivery, Shiprocket, BlueDart, Xpressbees) to 4x6 thermal or A4 sheets.',
    h1: 'Custom PDF Shipping Label Cropper',
    subtitle:
      'Manually set exact crop boundaries for Shiprocket, Delhivery, BlueDart, Xpressbees, or any custom courier PDF.',
    about:
      'The Custom Label Cropper gives you full manual control over the crop box (Left, Top, Width, Height) so you can crop any courier or D2C shipping label—including Shiprocket, Delhivery, BlueDart, and Xpressbees—to 4x6 thermal or A4 sheets.',
    features: [
      'Interactive manual crop sliders with live visual overlay on your PDF',
      'Works with Shiprocket, Delhivery, BlueDart, Xpressbees, DTDC, and India Post',
      'Outputs 4x6" thermal or A4 (4-up / 2-up) PDFs',
      '100% client-side processing with zero server uploads',
    ],
    faqs: [
      {
        q: 'Can I use Custom mode for Shiprocket or Delhivery labels?',
        a: 'Yes. Upload your Shiprocket or Delhivery PDF, adjust the Left/Top/Width/Height sliders to frame the label, and download.',
      },
      {
        q: 'Does the custom crop apply to all pages in a bulk PDF?',
        a: 'Yes, the exact crop box you set is applied uniformly across every page of your uploaded PDFs.',
      },
    ],
  },
];

export function getRouteBySlug(pathname: string): ToolRouteConfig {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return TOOL_ROUTES.find((r) => r.slug === normalized) ?? TOOL_ROUTES[0];
}

export function getRouteByPlatform(platformId: PlatformId): ToolRouteConfig {
  return TOOL_ROUTES.find((r) => r.platformId === platformId) ?? TOOL_ROUTES[0];
}
