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
    title: 'Label Crop Tool: Free Shipping Label Cropper for 4x6 & A4',
    description:
      'Free label crop tool for Flipkart, Meesho, Amazon and Myntra sellers. Crop shipping labels in bulk for 4x6 thermal or A4 and remove the invoice. No upload.',
    keywords: [
      'label crop',
      'label crop tool',
      'shipping label crop tool',
      'shipping label cropper',
      'ecommerce label crop',
      'label cropper online free',
      '4x6 label crop',
      'crop shipping label pdf',
      'remove invoice from label',
      'thermal label crop',
      'bulk label crop',
    ],
    h1: 'Free shipping label crop tool',
    intro: 'Crop label PDFs for 4×6 thermal, A6, A5 or A4. The invoice is removed and every label is ready to print.',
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
      {
        heading: 'How do I remove the invoice from a shipping label?',
        paragraphs: [
          'Add the label PDF and leave "Remove invoice" on. The tool looks for the invoice title on each page and keeps the label above it. Pages that only hold an invoice are left out.',
          'If you need the invoice for the parcel, turn the option off, or print it from your original PDF.',
        ],
      },
      {
        heading: 'How do I print 4 shipping labels on one A4 sheet?',
        paragraphs: [
          'Choose "A4, 4 labels" as the export size. The labels are placed two by two, so a normal printer uses one sheet for four orders.',
          'For self-adhesive sheets, pick a sheet with four equal labels and print at 100%.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop shipping labels',
      items: [
        'Download the label PDF from your seller panel.',
        'Add one or more PDFs above. Every page is checked for its label.',
        'Choose the export size: thermal 4×6, A6, A5, or A4 with 1, 2 or 4 labels.',
        'Crop, then download one PDF with all labels.',
      ],
    },
    faqs: [
      PRIVATE,
      {
        q: 'Which marketplaces work?',
        a: 'Flipkart, Meesho, Amazon India, Myntra, Ajio, JioMart, Snapdeal and GlowRoad labels can be cropped, and so can courier labels for orders from your own website. For any other marketplace or courier you can draw the crop area yourself.',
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
    title: 'Flipkart Label Crop Tool: Free 4x6 & A4, Without Invoice',
    description:
      'Crop Flipkart labels online for free. Remove the tax invoice, fit Ekart shipping labels to 4x6 thermal or 4 on A4, and print hundreds in bulk. No upload.',
    keywords: [
      'flipkart label crop',
      'flipkart label crop tool',
      'flipkart label cropper',
      'flipkart shipping label crop',
      'flipkart label crop 4x6',
      'flipkart label crop online free',
      'flipkart label without invoice',
      'flipkart thermal label print',
      'ekart label crop',
      'flipkart bulk label crop',
    ],
    h1: 'Flipkart label crop tool',
    intro: 'Turn Flipkart Seller Hub PDFs into clean 4×6 or A4 shipping labels, without the tax invoice.',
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
        'Choose 4×6 thermal or A4. The invoice is removed for you.',
        'Download the cropped labels.',
      ],
    },
    faqs: [
      {
        q: 'How do I get a Flipkart label without the invoice?',
        a: 'Add the Flipkart PDF and keep "Remove invoice" on. Everything from the words "Tax Invoice" down is cut away, and only the shipping label is left to print.',
      },
      {
        q: 'Do I still need to give the customer the Flipkart invoice?',
        a: 'Follow the packing rules in your Seller Hub. If you need the invoice, print it from the original PDF, or turn "Remove invoice" off to keep it on the page. This setting is there on tablets and computers.',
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
    title: 'Meesho Label Crop Tool: Free Bulk 4x6 & A4 Label Cropper',
    description:
      'Crop Meesho labels online in bulk for free. Remove the invoice from Valmo, Delhivery and other courier labels, then print on 4x6 thermal or A4. No upload.',
    keywords: [
      'meesho label crop',
      'meesho label crop tool',
      'meesho label cropper',
      'meesho shipping label crop',
      'meesho label crop online free',
      'meesho label crop 4x6',
      'meesho bulk label crop',
      'meesho label without invoice',
      'valmo label crop',
      'meesho thermal label print',
    ],
    h1: 'Meesho label crop tool',
    intro: 'Crop a whole day of Meesho shipping labels at once, with the invoice removed.',
    sections: [
      {
        heading: 'Why are Meesho labels turned sideways for 4×6?',
        paragraphs: [
          'A label that is wider than it is tall prints clearly larger on a 4×6 sticker when it is turned by 90 degrees, and Meesho labels are often wide.',
          'EcomLabel Crop turns them for you. Prefer them upright? Use the Turn button until the print preview looks right. This setting is there on tablets and computers.',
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
        'Download one PDF with all labels.',
      ],
    },
    faqs: [
      {
        q: 'How do I print Meesho labels on a 4x6 thermal printer?',
        a: 'Crop the Meesho PDF with the export size "Thermal 4×6", then print it with the paper size 4 × 6 inch and the scale at 100%. Each label gets its own sticker.',
      },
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
    title: 'Amazon Label Crop Tool India: Free 4x6 & Invoice Remover',
    description:
      'Crop Amazon India shipping labels for free. Remove invoice pages from Easy Ship and Self Ship PDFs and print labels on 4x6 thermal or A4. No upload.',
    keywords: [
      'amazon label crop',
      'amazon label crop tool',
      'amazon label cropper',
      'amazon shipping label crop',
      'amazon label 4x6',
      'amazon easy ship label crop',
      'amazon invoice remover',
      'amazon label without invoice',
      'amazon seller label print india',
    ],
    h1: 'Amazon label crop tool for India',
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
          'Turn "Remove invoice" off and all pages are kept. This setting is there on tablets and computers. With A4 and 2 labels per sheet, a label and the invoice page after it then share one sheet.',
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
        q: 'How do I convert an Amazon A4 label to 4x6?',
        a: 'Add the A4 PDF from Seller Central and choose "Thermal 4×6". The label is cut out of the page and scaled to fill a 4 × 6 inch page.',
      },
      {
        q: 'Does it work for Easy Ship and Self Ship?',
        a: 'Yes, if the label is a PDF. The crop follows what is printed on each page.',
      },
      {
        q: 'A label is missing. What can I do?',
        a: 'Turn "Remove invoice" off to include every page again, or use "Adjust crop" to draw the area yourself. On a phone, use the Custom page for this.',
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
    title: 'Myntra Label Crop Tool: Free 4x6 & A4 Shipping Label PDF',
    description:
      'Crop Myntra shipping labels online for free. Trim white space, remove the invoice and print partner labels on 4x6 thermal stickers or A4 sheets, in bulk.',
    keywords: [
      'myntra label crop',
      'myntra label crop tool',
      'myntra label cropper',
      'myntra shipping label',
      'myntra label 4x6',
      'myntra label print',
      'myntra ppmp label',
      'myntra seller label pdf',
    ],
    h1: 'Myntra label crop tool',
    intro: 'Print Myntra partner labels on 4×6 thermal stickers or A4 sheets.',
    sections: [
      {
        heading: 'How are Myntra partner labels cropped?',
        paragraphs: [
          'The label is cut out to its printed edges, without the tax invoice if there is one on the page.',
          'Warehouses and couriers can use different layouts. If the yellow crop area in the preview misses a part, choose "Adjust crop" and drag the corners. The same area is then used for every page. On a phone, use the Custom page for this.',
        ],
      },
      {
        heading: 'Which size should I print Myntra labels in?',
        paragraphs: [
          'Use thermal 4×6 for a label printer. Without one, A4 with 4 labels saves the most paper, and A4 with 2 labels prints larger.',
          'On tablets and computers, the print preview shows the first sheet exactly as it will print.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Myntra labels',
      items: [
        'Download the shipping labels from the Myntra partner portal.',
        'Add the PDF above and check the yellow crop area.',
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
    title: 'Ajio Label Crop Tool: Free 4x6 & A4 Shipping Label PDF',
    description:
      'Crop Ajio shipping labels online for free. Remove the invoice, join many orders into one PDF and print on 4x6 thermal, A6 or A4 paper. No sign-up.',
    keywords: [
      'ajio label crop',
      'ajio label crop tool',
      'ajio label cropper',
      'ajio shipping label',
      'ajio label 4x6',
      'ajio seller label print',
      'ajio label pdf',
    ],
    h1: 'Ajio label crop tool',
    intro: 'Make Ajio seller labels fit your 4×6, A6 or A4 paper.',
    sections: [
      {
        heading: 'How do I print many Ajio orders at once?',
        paragraphs: [
          'Add the PDFs of all orders together. They become a single PDF, so you print once instead of opening each file.',
          'Each label is cut out of its page and scaled to fill your paper, so the barcode is larger and easier to scan.',
        ],
      },
      {
        heading: 'How do I remove the invoice from an Ajio label?',
        paragraphs: [
          'Keep "Remove invoice" on. If the invoice is below the label, it is cut away, and pages with only an invoice are left out of the download.',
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
    title: 'JioMart Label Crop Tool: Free Online 4x6 & A4 Cropper',
    description:
      'Crop JioMart shipping labels online for free. Remove the invoice and white space and print sharp barcodes on 4x6 thermal or A4 paper. No sign-up.',
    keywords: [
      'jiomart label crop',
      'jiomart label crop tool',
      'jiomart label cropper',
      'jiomart shipping label',
      'jiomart label 4x6',
      'jiomart seller label print',
      'jiomart label pdf',
    ],
    h1: 'JioMart label crop tool',
    intro: 'Cut JioMart shipping labels to size for thermal and normal printers.',
    sections: [
      {
        heading: 'How can I test a JioMart label before printing all of them?',
        paragraphs: [
          'Print one label on normal paper first, hold it against a 4×6 sticker, and scan the barcode with your phone. If both fit, print the rest.',
          'Each page is checked for an invoice title. What is above it is kept as the label, and the empty edges are trimmed.',
        ],
      },
      {
        heading: 'How do I print JioMart labels without a thermal printer?',
        paragraphs: [
          'Choose A4 with 2 or 4 labels and print on a normal inkjet or laser printer. Cut the sheet and fix each label to its parcel, with the barcode flat and free of folds.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop JioMart labels',
      items: [
        'Download the label PDF from the JioMart seller panel.',
        'Add it above.',
        'Choose 4×6 thermal or A4 and download.',
      ],
    },
    faqs: [
      {
        q: 'What if my JioMart label has another layout?',
        a: 'Choose "Adjust crop" and drag the frame around the label. The area is used for all pages of your PDFs. On a phone, use the Custom page for this.',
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
    title: 'Snapdeal Label Crop Tool: Free 4x6 or 4 Labels on A4',
    description:
      'Crop Snapdeal shipping labels online for free. Get one label per 4x6 thermal page or 4 labels on one A4 sheet, with the invoice removed. No upload.',
    keywords: [
      'snapdeal label crop',
      'snapdeal label crop tool',
      'snapdeal label cropper',
      'snapdeal shipping label',
      'snapdeal label 4x6',
      'snapdeal seller label print',
      '4 labels on one a4',
    ],
    h1: 'Snapdeal label crop tool',
    intro: 'Get print-ready Snapdeal shipping labels from the seller panel PDF.',
    sections: [
      {
        heading: 'Can I mix Snapdeal labels with other marketplaces?',
        paragraphs: [
          'Yes. Add Snapdeal, Flipkart and Meesho PDFs together. Each page is cropped by its own content, so mixed files end up in one print job.',
        ],
      },
      {
        heading: 'How do I print 4 Snapdeal labels on one A4 page?',
        paragraphs: [
          'Choose "A4, 4 labels" as the export size. Four Snapdeal labels are placed on each sheet, two by two, and the last sheet holds what is left.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop Snapdeal labels',
      items: [
        'Download your labels from the Snapdeal seller panel.',
        'Add the PDF above.',
        'Choose the paper size and download.',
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
    title: 'GlowRoad Label Crop Tool: Free Online on Mobile & PC',
    description:
      'Crop GlowRoad shipping labels for free on your phone or computer. Remove the invoice and print on 4x6 thermal or A4 paper. No app and no sign-up.',
    keywords: [
      'glowroad label crop',
      'glowroad label crop tool',
      'glowroad label cropper',
      'glowroad shipping label',
      'glowroad label 4x6',
      'label crop on mobile',
      'glowroad supplier label',
    ],
    h1: 'GlowRoad label crop tool',
    intro: 'Crop GlowRoad supplier labels on your phone or computer.',
    sections: [
      {
        heading: 'Can I crop GlowRoad labels on a phone?',
        paragraphs: [
          'Yes. The tool runs in the browser of your phone, so you need neither a computer nor an app.',
          'Save the label PDF, open this page, add the file and download the result. Then print it from the app that belongs to your printer.',
        ],
      },
      {
        heading: 'Which paper sizes can I use for GlowRoad labels?',
        paragraphs: [
          'You can use thermal 4×6, A6, A5, or A4 with 1, 2 or 4 labels. Thermal 4×6 suits a label printer, and A4 suits a printer at home or in a shop.',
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
    slug: '/website-order-label-cropper',
    tool: 'crop',
    platform: 'website',
    name: 'Website',
    title: 'Website Order Label Crop: Shopify & WooCommerce, Free 4x6',
    description:
      'Crop shipping labels for orders from your own website, such as Shopify or WooCommerce. Trim courier label PDFs to 4x6 thermal, A6 or A4, in bulk and free.',
    keywords: [
      'website order label crop',
      'shopify shipping label 4x6',
      'woocommerce shipping label 4x6',
      'own website order label print',
      'd2c shipping label crop',
      'courier label crop',
    ],
    h1: 'Website order label crop tool',
    intro: 'Print courier labels for orders from your own online store on 4×6 stickers or A4 sheets.',
    sections: [
      {
        heading: 'Which website orders does this work for?',
        paragraphs: [
          'It works for any store, such as Shopify, WooCommerce, Magento or a website made for you, as long as your courier or shipping app gives you the label as a PDF.',
          'The tool looks at the page and not at the shop. It keeps the label, cuts away a tax invoice below it and trims the white space.',
        ],
      },
      {
        heading: 'What if the label of my courier is not found correctly?',
        paragraphs: [
          'Couriers use many layouts. If a part is missing, open the Custom page and draw the crop area yourself. It is then used for every page of the PDF.',
        ],
      },
      {
        heading: 'Can I print website and marketplace orders together?',
        paragraphs: [
          'Yes. Add the PDFs from your website, Flipkart, Meesho or Amazon at the same time and choose one export size. You get one PDF for all orders of the day.',
        ],
      },
    ],
    steps: {
      heading: 'How to crop website order labels',
      items: [
        'Download the label PDF from your courier or shipping app.',
        'Add one or more PDFs above.',
        'Choose 4×6 thermal, A6, A5 or A4.',
        'Crop, then download one PDF with all labels.',
      ],
    },
    faqs: [
      {
        q: 'Do I have to connect my Shopify or WooCommerce store?',
        a: 'No. You only add the label PDF. The tool has no access to your store or your orders.',
      },
      PRIVATE,
      FREE,
      SIZE,
    ],
    updated: UPDATED,
  },
  {
    slug: '/custom-label-cropper',
    tool: 'crop',
    platform: 'custom',
    name: 'Custom',
    title: 'Shiprocket & Delhivery Label Crop: Crop Any Label PDF',
    description:
      'Crop Shiprocket, Delhivery, Blue Dart, DTDC or any label PDF for free. Draw the crop area once, use it on every page, and print on 4x6 thermal or A4.',
    keywords: [
      'shiprocket label crop',
      'delhivery label crop',
      'blue dart label crop',
      'dtdc label crop',
      'xpressbees label crop',
      'custom label crop',
      'crop pdf to 4x6',
      'a4 to 4x6 label converter',
      'crop any label pdf',
    ],
    h1: 'Crop any shipping label PDF',
    intro: 'Drag the frame around the label. Every page is cropped the same way, for 4×6 or A4.',
    sections: [
      {
        heading: 'When should I draw the crop area myself?',
        paragraphs: [
          'Draw it yourself when a label comes from a courier or shop system with its own layout, such as Shiprocket, Delhivery, Blue Dart, Xpressbees, DTDC or India Post, or when you want only a part of the label.',
          'The area is stored as a share of the page. Pages of the same size are therefore cropped at exactly the same place. Crop PDFs with different layouts one after the other.',
        ],
      },
      {
        heading: 'How do I convert an A4 label to 4x6?',
        paragraphs: [
          'Add the A4 PDF, draw the frame around the label and choose "Thermal 4×6". The part inside the frame is scaled to fill a 4 × 6 inch page, on every page of the PDF.',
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
    title: 'Merge Shipping Labels: Combine Label PDFs Online Free',
    description:
      'Merge shipping label PDFs into one file for free. Join Flipkart, Meesho and Amazon labels, set the order, rotate pages and print them together. No upload.',
    keywords: [
      'merge shipping labels',
      'merge label pdf',
      'combine shipping labels',
      'join label pdf',
      'merge pdf for printing',
      'merge flipkart and meesho labels',
      'rotate label pdf',
      'merge pdf online free',
    ],
    h1: 'Merge shipping label PDFs',
    intro: 'Put several PDFs in order, turn them if needed, and print them in one go.',
    sections: [
      {
        heading: 'Merge or crop: which one do I need?',
        paragraphs: [
          'Use merge when the pages are already the right size and you only want one file. Use the label cropper when the label shares a page with an invoice or white space.',
          'PDFs you cropped in the same tab are offered here, so you can merge them without choosing the files again. You can add your own label PDFs to them. The list is gone when you close the tab.',
        ],
      },
      {
        heading: 'Can I merge labels from different marketplaces?',
        paragraphs: [
          'Yes. Add Flipkart, Meesho, Amazon and other label PDFs together, and they become one file in the order you choose.',
          'Each page keeps its own size. For one print job, crop all labels to the same export size first.',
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
    title: 'About EcomLabel Crop: Free Label Tool for Online Sellers',
    description:
      'EcomLabel Crop is a free shipping label crop tool for online sellers in India, made by ViteNest. Read how it works, stays free and keeps PDFs private.',
    keywords: ['about ecomlabel crop', 'ecomlabel crop', 'vitenest', 'label tool for online sellers'],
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
    title: 'Privacy Policy: Your Label PDFs Stay on Your Device',
    description:
      'EcomLabel Crop crops label PDFs in your browser and never uploads them. Read what is stored on your device and how ads, cookies and statistics work.',
    keywords: ['ecomlabel crop privacy policy', 'private label crop tool'],
    h1: 'Privacy policy',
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
    title: 'Terms and Conditions | EcomLabel Crop',
    description:
      'Read the terms for using EcomLabel Crop, the free label crop tool: your files, checking labels before printing, marketplace names, ads and responsibility.',
    keywords: ['ecomlabel crop terms and conditions'],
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
