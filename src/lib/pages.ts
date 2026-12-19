import type { PlatformId } from './platforms';

export interface Page {
  slug: string;
  tool: 'crop' | 'merge' | 'none';
  platform: PlatformId;
  /** Short name for links. */
  name: string;
  title: string;
  description: string;
  keywords: string[];
  h1: string;
  intro: string;
  /** The first sentence answers the heading, so search engines and assistants can quote it. */
  sections: { heading: string; paragraphs: string[] }[];
  steps?: { heading: string; items: string[] };
  faqs: { q: string; a: string }[];
  /** Change this when the text of the page changes. The sitemap uses it. */
  updated: string;
}

const UPDATED = '2026-12-19';

const PRIVATE = {
  q: 'Are my PDFs or customer addresses uploaded?',
  a: 'No. The PDF is opened, cropped and saved by your own browser. All the work happens on your own device, so no server receives or stores your files.',
};
const FREE = {
  q: 'Is it free? Is there a daily limit?',
  a: 'It is free, without sign-up, watermark or daily limit. The only limit is the memory of your phone or computer.',
};
const SIZE = {
  q: 'My label prints too small or cut off. What should I check?',
  a: 'In the print window, choose the same paper size as your export size, such as 4 × 6 inch (100 × 150 mm), A6 or A4, and set the scale to 100% or "Actual size".',
};

export const PAGES: Page[] = [
  {
    slug: '/',
    tool: 'crop',
    platform: 'auto',
    name: 'All',
    title: 'Shipping Label Crop Tool: Free 4x6 & A4 PDF Cropper',
    description:
      'Crop Flipkart, Meesho, Amazon and Myntra shipping labels for 4x6 thermal or A4 printing. Removes the tax invoice. Free, in bulk, private in your browser.',
    keywords: [
      'shipping label crop',
      'label cropper',
      '4x6 label crop',
      'ecommerce label crop',
      'invoice remover',
      'thermal label pdf',
    ],
    h1: 'Crop shipping labels for 4×6 or A4',
    intro: 'Add your label PDFs. The invoice is removed and every label is ready to print.',
    sections: [
      {
        heading: 'What is a shipping label cropper?',
        paragraphs: [
          'A shipping label cropper cuts the courier label out of the A4 PDF that a marketplace gives you, so it fills a 4×6 inch thermal label or shares an A4 sheet with others.',
          'Marketplaces such as Flipkart and Meesho often put the label and the tax invoice on one page. Printing that page on a thermal printer makes the barcode tiny, and cutting paper by hand takes time. EcomLabel Crop looks for the invoice title on each page, keeps what is above it and trims the white space.',
        ],
      },
      {
        heading: 'Which paper size should I choose?',
        paragraphs: [
          'Choose 4×6 thermal if you have a label printer: each label gets its own 4 × 6 inch (about 100 × 150 mm) page. With a normal inkjet or laser printer, choose A4 with 4 labels to save paper, or A4 with 2 labels for larger print.',
          'Wide labels are turned automatically when that prints them larger.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop shipping labels',
      items: [
        'Download the label PDF from your seller panel.',
        'Add one or more PDFs above. Every page is checked for its label.',
        'Choose the export size: thermal 4×6, A6, A5, or A4 with 1, 2 or 4 labels.',
        'Check the print preview, then download one PDF with all labels.',
      ],
    },
    faqs: [
      PRIVATE,
      {
        q: 'Which marketplaces work?',
        a: 'Flipkart, Meesho, Amazon India, Myntra, Ajio, JioMart, Snapdeal and GlowRoad labels can be cropped. For any other marketplace or courier you can draw the crop area yourself.',
      },
      {
        q: 'Can I crop many labels at once?',
        a: 'Yes. Add several PDFs, each with many pages. You get one PDF with all labels in the same order.',
      },
      FREE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/flipkart-label-cropper',
    tool: 'crop',
    platform: 'flipkart',
    name: 'Flipkart',
    title: 'Flipkart Label Crop: Free 4x6 Thermal & A4 PDF Tool',
    description:
      'Crop Flipkart shipping labels to 4x6 thermal or A4 size and remove the tax invoice. Bulk PDFs from Seller Hub, free and without upload.',
    keywords: [
      'flipkart label crop',
      'flipkart label cropper',
      'flipkart label 4x6',
      'flipkart invoice remove',
      'ekart label crop',
    ],
    h1: 'Flipkart label crop',
    intro: 'Turn Flipkart Seller Hub PDFs into clean 4×6 or A4 labels, without the tax invoice.',
    sections: [
      {
        heading: 'What is cut from a Flipkart label PDF?',
        paragraphs: [
          'The tax invoice is removed and the shipping label is kept, including its courier barcode, address and order details.',
          'A Flipkart PDF usually has a narrow label at the top of an A4 page and the tax invoice below it. The cut is made above the words "Tax Invoice", and the white space on both sides is trimmed, so the label fills the 4×6 sticker.',
        ],
      },
      {
        heading: 'Can I print Flipkart labels without a thermal printer?',
        paragraphs: [
          'Yes. Choose A4 with 4 labels, and four Flipkart labels share one sheet. That uses a quarter of the paper of a PDF with one label per page. Cut the sheet in four and fix each label with a clear pouch or tape.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Flipkart labels',
      items: [
        'In Flipkart Seller Hub, download the labels for your orders as a PDF.',
        'Add the PDF above. Ekart and other courier labels work the same way.',
        'Keep "Remove invoice" on and choose 4×6 thermal or A4.',
        'Check the preview and download the cropped labels.',
      ],
    },
    faqs: [
      {
        q: 'Do I still need to give the customer the Flipkart invoice?',
        a: 'Follow the packing rules in your Seller Hub. If you need the invoice, print it from the original PDF, or turn "Remove invoice" off to keep it on the page.',
      },
      {
        q: 'Can I crop a Flipkart PDF with hundreds of labels?',
        a: 'Yes. Each page is checked on its own, and you get one PDF with all labels. Large files take longer, because your own device does the work.',
      },
      PRIVATE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/meesho-label-cropper',
    tool: 'crop',
    platform: 'meesho',
    name: 'Meesho',
    title: 'Meesho Label Crop: Free Bulk 4x6 & A4 PDF Cropper',
    description:
      'Crop Meesho labels in bulk for 4x6 thermal printers or A4 sheets. Removes the tax invoice from Valmo, Delhivery and other courier labels. Free and private.',
    keywords: [
      'meesho label crop',
      'meesho label cropper',
      'meesho label 4x6',
      'valmo label crop',
      'meesho bulk label',
    ],
    h1: 'Meesho label crop',
    intro: 'Crop a whole day of Meesho orders at once, with the invoice removed.',
    sections: [
      {
        heading: 'Why are Meesho labels turned sideways for 4×6?',
        paragraphs: [
          'A label that is wider than it is tall prints clearly larger on a 4×6 sticker when it is turned by 90 degrees, and Meesho labels are often wide.',
          'EcomLabel Crop turns them for you. Prefer them upright? Use the Turn button until the print preview looks right.',
        ],
      },
      {
        heading: 'Which Meesho couriers work?',
        paragraphs: [
          'The courier does not matter. The label is found by looking for the tax invoice below it, not by the name of the courier, so Valmo, Delhivery, Xpressbees, Shadowfax and Ecom Express labels are treated the same.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Meesho labels in bulk',
      items: [
        'In the Meesho Supplier Panel, select your orders and download their labels.',
        'Add the PDF, or several PDFs, above.',
        'Choose 4×6 thermal or A4 with 4 labels.',
        'Check the preview and download one PDF with all labels.',
      ],
    },
    faqs: [
      {
        q: 'Is the product detail table kept on the Meesho label?',
        a: 'Yes. Everything above the tax invoice stays, including the product details that help you pack.',
      },
      FREE,
      PRIVATE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/amazon-label-cropper',
    tool: 'crop',
    platform: 'amazon',
    name: 'Amazon',
    title: 'Amazon Label Crop India: Free 4x6 & A4 PDF Cropper',
    description:
      'Crop Amazon India shipping labels for 4x6 thermal or A4 printing. Leaves out separate invoice pages from Easy Ship PDFs. Free and private.',
    keywords: [
      'amazon label crop',
      'amazon shipping label 4x6',
      'amazon easy ship label',
      'amazon invoice remove',
      'atspl label',
    ],
    h1: 'Amazon India label crop',
    intro: 'Keep the shipping labels, leave out the invoice pages, and print on 4×6 or A4.',
    sections: [
      {
        heading: 'How are Amazon PDFs different?',
        paragraphs: [
          'Amazon India often puts the shipping label and the invoice on separate pages, so every second page can be an invoice.',
          'With "Remove invoice" on, pages that only hold an invoice are left out and the label pages are trimmed. The tool shows how many pages it left out, so you can compare the number of labels with your orders.',
        ],
      },
      {
        heading: 'How do I keep the Amazon invoices?',
        paragraphs: [
          'Turn "Remove invoice" off and all pages are kept. With A4 and 2 labels per sheet, a label and the invoice page after it then share one sheet.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Amazon shipping labels',
      items: [
        'In Seller Central, save the shipping labels of your orders as a PDF.',
        'Add the PDF above.',
        'Choose 4×6 thermal, or A4 with 4 or 2 labels.',
        'Compare the number of labels with your orders, then download.',
      ],
    },
    faqs: [
      {
        q: 'Does it work for Easy Ship and Self Ship?',
        a: 'Yes, if the label is a PDF. The crop follows what is printed on each page.',
      },
      {
        q: 'A label is missing. What can I do?',
        a: 'Turn "Remove invoice" off to include every page again, or use "Adjust crop" to draw the area yourself.',
      },
      PRIVATE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/myntra-label-cropper',
    tool: 'crop',
    platform: 'myntra',
    name: 'Myntra',
    title: 'Myntra Label Crop: Free 4x6 Thermal & A4 PDF Tool',
    description:
      'Crop Myntra shipping label PDFs to 4x6 thermal or A4 sheets. White space and invoice are removed. Free, in bulk, in your browser.',
    keywords: ['myntra label crop', 'myntra shipping label', 'myntra label 4x6', 'myntra ppmp label'],
    h1: 'Myntra label crop',
    intro: 'Print Myntra partner labels on 4×6 stickers or A4 sheets.',
    sections: [
      {
        heading: 'How are Myntra partner labels cropped?',
        paragraphs: [
          'The label is cut out to its printed edges, without the tax invoice if there is one on the page.',
          'Warehouses and couriers can use different layouts. If the orange frame in the preview misses a part, choose "Adjust crop" and drag the corners. The same area is then used for every page.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Myntra labels',
      items: [
        'Download the shipping labels from the Myntra partner portal.',
        'Add the PDF above and check the orange frame.',
        'Choose 4×6 thermal or A4, then download.',
      ],
    },
    faqs: [
      {
        q: 'Which thermal printers can print the result?',
        a: 'Any printer that takes 4 × 6 inch labels and prints PDFs from your computer, whatever its brand.',
      },
      PRIVATE,
      FREE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/ajio-label-cropper',
    tool: 'crop',
    platform: 'ajio',
    name: 'Ajio',
    title: 'Ajio Label Crop: Free 4x6 Thermal & A4 PDF Cropper',
    description:
      'Crop Ajio shipping labels to 4x6 thermal or A4 size, remove the invoice and combine many orders into one PDF. Free and private.',
    keywords: ['ajio label crop', 'ajio shipping label', 'ajio label 4x6', 'ajio seller label'],
    h1: 'Ajio label crop',
    intro: 'Make Ajio seller labels fit your 4×6 or A4 paper.',
    sections: [
      {
        heading: 'How do I print many Ajio orders at once?',
        paragraphs: [
          'Add the PDFs of all orders together. They become a single PDF, so you print once instead of opening each file.',
          'Each label is cut out of its page and scaled to fill your paper, so the barcode is larger and easier to scan.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Ajio labels',
      items: [
        'Download the labels from the Ajio seller portal.',
        'Add all PDFs above at once.',
        'Choose the paper size and download one PDF.',
      ],
    },
    faqs: [
      {
        q: 'Are the labels kept in order?',
        a: 'Yes. They follow the order of the files you added and of the pages in each file.',
      },
      PRIVATE,
      FREE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/jiomart-label-cropper',
    tool: 'crop',
    platform: 'jiomart',
    name: 'JioMart',
    title: 'JioMart Label Crop: Free 4x6 Thermal & A4 PDF Tool',
    description:
      'Crop JioMart shipping labels for 4x6 thermal printers or A4 paper. Removes the invoice and white space. Free, no sign-up.',
    keywords: ['jiomart label crop', 'jiomart shipping label', 'jiomart label 4x6', 'jiomart seller label'],
    h1: 'JioMart label crop',
    intro: 'Cut JioMart labels to size for thermal and normal printers.',
    sections: [
      {
        heading: 'How can I test a JioMart label before printing all of them?',
        paragraphs: [
          'Print one label on normal paper first, hold it against a 4×6 sticker, and scan the barcode with your phone. If both fit, print the rest.',
          'Each page is checked for an invoice title. What is above it is kept as the label, and the empty edges are trimmed.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop JioMart labels',
      items: [
        'Download the label PDF from the JioMart seller panel.',
        'Add it above and look at the print preview.',
        'Choose 4×6 thermal or A4 and download.',
      ],
    },
    faqs: [
      {
        q: 'What if my JioMart label has another layout?',
        a: 'Choose "Adjust crop" and drag the frame around the label. The area is used for all pages of your PDFs.',
      },
      PRIVATE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/snapdeal-label-cropper',
    tool: 'crop',
    platform: 'snapdeal',
    name: 'Snapdeal',
    title: 'Snapdeal Label Crop: Free 4x6 Thermal & A4 Tool',
    description:
      'Crop Snapdeal shipping label PDFs to 4x6 thermal or A4 sheets with 2 or 4 labels. Invoice removed. Free and private.',
    keywords: ['snapdeal label crop', 'snapdeal shipping label', 'snapdeal label 4x6', 'snapdeal seller label'],
    h1: 'Snapdeal label crop',
    intro: 'Get print-ready Snapdeal labels from the seller panel PDF.',
    sections: [
      {
        heading: 'Can I mix Snapdeal labels with other marketplaces?',
        paragraphs: [
          'Yes. Add Snapdeal, Flipkart and Meesho PDFs together. Each page is cropped by its own content, so mixed files end up in one print job.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Snapdeal labels',
      items: [
        'Download your labels from the Snapdeal seller panel.',
        'Add the PDF above.',
        'Choose the paper size, check the preview and download.',
      ],
    },
    faqs: [
      {
        q: 'Can I crop a Snapdeal manifest?',
        a: 'A manifest is a list of parcels and does not need cropping. Add only the label PDF here.',
      },
      PRIVATE,
      FREE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/glowroad-label-cropper',
    tool: 'crop',
    platform: 'glowroad',
    name: 'GlowRoad',
    title: 'GlowRoad Label Crop: Free 4x6 Thermal & A4 Tool',
    description:
      'Crop GlowRoad shipping labels to 4x6 thermal or A4 sheets on a phone or computer. Invoice removed, free and private.',
    keywords: ['glowroad label crop', 'glowroad shipping label', 'glowroad label 4x6', 'glowroad supplier label'],
    h1: 'GlowRoad label crop',
    intro: 'Crop GlowRoad supplier labels on your phone or computer.',
    sections: [
      {
        heading: 'Can I crop GlowRoad labels on a phone?',
        paragraphs: [
          'Yes. The tool runs in the browser of your phone, so you need neither a computer nor an app.',
          'Save the label PDF, open this page, add the file and download the result. Then print it from the app that belongs to your printer.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop GlowRoad labels',
      items: ['Save the label PDF from GlowRoad.', 'Add it above.', 'Choose 4×6 thermal or A4 and download.'],
    },
    faqs: [
      {
        q: 'Does it work on Android and iPhone?',
        a: 'Yes, in an up-to-date browser. Very large PDFs are easier on a computer, because it has more memory.',
      },
      PRIVATE,
      FREE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/custom-label-cropper',
    tool: 'crop',
    platform: 'custom',
    name: 'Custom',
    title: 'Custom Label Crop: Shiprocket, Delhivery & Any PDF',
    description:
      'Draw the crop area yourself for Shiprocket, Delhivery, Blue Dart, DTDC or any other label PDF. Applied to all pages, for 4x6 or A4. Free.',
    keywords: [
      'custom label crop',
      'shiprocket label crop',
      'delhivery label 4x6',
      'blue dart label crop',
      'crop pdf to 4x6',
    ],
    h1: 'Crop any label PDF',
    intro: 'Drag the frame around the label. Every page is cropped the same way.',
    sections: [
      {
        heading: 'When should I draw the crop area myself?',
        paragraphs: [
          'Draw it yourself when a label comes from a courier or shop system with its own layout, such as Shiprocket, Delhivery, Blue Dart, Xpressbees, DTDC or India Post, or when you want only a part of the label.',
          'The area is stored as a share of the page. Pages of the same size are therefore cropped at exactly the same place. Crop PDFs with different layouts one after the other.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop a custom label',
      items: [
        'Add your PDF above.',
        'Drag the frame to move it and its corners to resize it. Arrow keys work too.',
        'Look through the pages to check that the frame fits all of them.',
        'Choose the paper size and download.',
      ],
    },
    faqs: [
      {
        q: 'Can I crop a PDF with several labels on one page?',
        a: 'One area is cut from each page. For a sheet with several labels, crop once for each position and then join the results with the merge tool.',
      },
      PRIVATE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/merge-label-pdf',
    tool: 'merge',
    platform: 'auto',
    name: 'Merge PDFs',
    title: 'Merge Label PDFs: Combine & Rotate PDF Files Free',
    description:
      'Join shipping labels, invoices or any PDFs into one file. Change the order and rotate each file first. Free and private in your browser.',
    keywords: ['merge label pdf', 'combine shipping labels', 'merge pdf for printing', 'rotate pdf', 'join label pdf'],
    h1: 'Merge label PDFs',
    intro: 'Put several PDFs in order, turn them if needed, and print them in one go.',
    sections: [
      {
        heading: 'Merge or crop: which one do I need?',
        paragraphs: [
          'Use merge when the pages are already the right size and you only want one file. Use the label cropper when the label shares a page with an invoice or white space.',
          'PDFs you cropped in the same tab are offered here, so you can merge them without choosing the files again. The list is gone when you close the tab.',
        ],
      },
    ],
    steps: {
      heading: 'How to merge label PDFs',
      items: [
        'Add two or more PDFs above.',
        'Move them up or down to set the order, and turn files that are sideways.',
        'Download the merged PDF.',
      ],
    },
    faqs: [
      {
        q: 'Does merging lower the print quality?',
        a: 'No. Pages are copied as they are, so barcodes and text stay sharp.',
      },
      {
        q: 'Can I merge protected PDFs?',
        a: 'No. Open the PDF with its password, print it to a new PDF, and add that one.',
      },
      PRIVATE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/about-us',
    tool: 'none',
    platform: 'auto',
    name: 'About us',
    title: 'About Us: The Team Behind EcomLabel Crop',
    description:
      'EcomLabel Crop is a free label tool for online sellers in India, made by ViteNest. Read why it exists, how it works and how it stays free.',
    keywords: ['about ecomlabel crop', 'vitenest', 'shipping label tool for sellers'],
    h1: 'About us',
    intro: 'A free label tool for people who sell online.',
    sections: [
      {
        heading: 'What is EcomLabel Crop?',
        paragraphs: [
          'EcomLabel Crop is a free website that turns marketplace label PDFs into labels that are ready to print. It finds the shipping label on each page, leaves out the tax invoice, and saves the labels for thermal 4×6, A6, A5 or A4 paper.',
          'It works with label PDFs from Flipkart, Meesho, Amazon, Myntra, Ajio, JioMart, Snapdeal and GlowRoad. For any other label, you can draw the crop area yourself.',
        ],
      },
      {
        heading: 'Why did we make it?',
        paragraphs: [
          'Marketplaces often put the label and the invoice on one A4 page. Sellers then cut paper by hand or crop every PDF one by one. We wanted that to take a few clicks, for one order or for many.',
        ],
      },
      {
        heading: "How do we protect your customers' data?",
        paragraphs: [
          'Your PDFs stay on your device. Labels carry names, addresses and phone numbers, so all the work happens in your own browser and nothing is uploaded to us.',
        ],
      },
      {
        heading: 'How does it stay free?',
        paragraphs: ['Ads pay for the website. There is no sign-up, no watermark and no daily limit.'],
      },
      {
        heading: 'Who is behind it?',
        paragraphs: [
          'EcomLabel Crop is a product of ViteNest (vitenest.com) and is developed by ViteRank (viterank.com).',
        ],
      },
    ],
    faqs: [],
    updated: UPDATED,
  },
  {
    slug: '/privacy',
    tool: 'none',
    platform: 'auto',
    name: 'Privacy',
    title: 'Privacy: Your Label PDFs Stay on Your Device',
    description:
      'EcomLabel Crop handles PDFs in your browser and never uploads them. Read what is stored on your device and how ads work.',
    keywords: ['ecomlabel crop privacy'],
    h1: 'Privacy',
    intro: 'Your label PDFs never leave your device.',
    sections: [
      {
        heading: 'Your files',
        paragraphs: [
          'PDFs are opened, cropped and merged by your own browser. They are not uploaded. PDFs you cropped stay in the open tab so you can merge them, and everything is gone when you close or reload it.',
        ],
      },
      {
        heading: 'What is stored',
        paragraphs: [
          'If you switch between the light and dark design, that choice is saved in your browser. There is no account. Like any website, the server that delivers these pages can see technical details such as your IP address and browser.',
        ],
      },
      {
        heading: 'Ads',
        paragraphs: [
          'Ads keep the tool free. They are managed by ViteNest, the company behind this site, which counts views and clicks. Some ads can come from advertising networks, which may use cookies and receive your IP address under their own privacy rules. You can block cookies from other websites in your browser settings.',
        ],
      },
      {
        heading: 'Visitor statistics',
        paragraphs: [
          'This site can use Google Tag Manager to measure visits. The measuring tools it loads may use cookies and receive your IP address and the pages you open. They do not receive your PDFs.',
        ],
      },
    ],
    faqs: [],
    updated: UPDATED,
  },
  {
    slug: '/terms-and-conditions',
    tool: 'none',
    platform: 'auto',
    name: 'Terms and conditions',
    title: 'Terms and Conditions of EcomLabel Crop',
    description:
      'The rules for using EcomLabel Crop: free use, your files, checking labels before printing, marketplace names, ads and our responsibility.',
    keywords: ['ecomlabel crop terms', 'terms and conditions'],
    h1: 'Terms and conditions',
    intro: 'By using EcomLabel Crop, you agree to these terms.',
    sections: [
      {
        heading: 'Using the website',
        paragraphs: [
          'You may use EcomLabel Crop for free, for private and business work. Please do not use it for anything unlawful, try to break or overload it, or copy the website and offer it as your own.',
        ],
      },
      {
        heading: 'Your files',
        paragraphs: [
          'Your PDFs remain yours, and they are processed on your own device. We do not receive them, so we cannot restore a file that you lose. Keep the original PDF until your order has been delivered.',
          'Only use labels that you are allowed to use, and handle the customer details on them as the law and your marketplace require.',
        ],
      },
      {
        heading: 'Check every label before you print',
        paragraphs: [
          'Labels are found automatically, and the result can be wrong. Before you ship, check that the barcode, address and order details are complete and can be read, and that you include any invoice the marketplace or the law asks for.',
        ],
      },
      {
        heading: 'Marketplace names and logos',
        paragraphs: [
          'EcomLabel Crop is an independent tool. It is not connected to, approved by or sponsored by Flipkart, Meesho, Amazon, Myntra, Ajio, JioMart, Snapdeal, GlowRoad or any courier. Their names and logos belong to their owners and are only used to show which labels the tool supports.',
        ],
      },
      {
        heading: 'Ads and other websites',
        paragraphs: [
          'The website shows ads and links to other websites. Those websites are run by others, who are responsible for their content, products and privacy rules.',
        ],
      },
      {
        heading: 'Our responsibility',
        paragraphs: [
          'The tool is offered as it is, without a guarantee that it is always available or free of mistakes. As far as the law allows, we are not responsible for losses from using it, such as rejected or delayed parcels, marketplace penalties or wrongly printed labels.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: [
          'We can change the tool and these terms. The terms on this page are the ones that apply when you use the website.',
        ],
      },
    ],
    faqs: [],
    updated: UPDATED,
  },
];

export function pageAt(path: string): Page | undefined {
  const slug = path.replace(/\/+$/, '') || '/';
  return PAGES.find((page) => page.slug === slug);
}

export const cropPages = PAGES.filter((page) => page.tool === 'crop');
export const pageOf = (platform: PlatformId) => cropPages.find((page) => page.platform === platform) ?? PAGES[0];
