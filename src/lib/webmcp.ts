// Lets AI assistants in the browser use this site: https://developer.chrome.com/docs/ai/webmcp
// Still a trial in Chrome, so every other browser skips this.
import { PAGES, cropPages, pageOf } from './pages';
import { PLATFORM_IDS, PLATFORM_LABELS, PRESETS, type PlatformId, type PresetId } from './platforms';
import { urlOf } from './seo';

/** What the cropper lets an assistant see and change. */
export interface CropControls {
  status: () => {
    files: string[];
    pages: number;
    labels: number;
    pagesLeftOut: number;
    paper: PresetId;
    removeInvoice: boolean;
  };
  set: (change: { paper?: PresetId; removeInvoice?: boolean }) => void;
  /** Returns the number of labels saved. */
  download: () => Promise<number>;
}

interface Tool {
  name: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint?: boolean };
  execute: (input?: Record<string, unknown>) => Promise<string>;
}

interface ModelContext {
  registerTool?: (tool: Tool, options: { signal: AbortSignal }) => unknown;
}

const NO_INPUT = { type: 'object', properties: {} };
const MARKETPLACE_INPUT = {
  type: 'object',
  properties: { marketplace: { type: 'string', enum: PLATFORM_IDS } },
  required: ['marketplace'],
};
const NOT_OPEN = 'The label cropper is not open. Call open_label_cropper first.';
const UNKNOWN = `Unknown marketplace. Use one of: ${PLATFORM_IDS.join(', ')}`;

const readMarketplace = (input?: Record<string, unknown>) =>
  PLATFORM_IDS.find((id): id is PlatformId => id === input?.marketplace);

/** Registers the tools and returns a function that removes them again. */
export function registerTools(
  controls: { current: CropControls | null },
  navigate: (slug: string) => void,
): (() => void) | undefined {
  const context =
    (document as { modelContext?: ModelContext }).modelContext ??
    (navigator as { modelContext?: ModelContext }).modelContext; // it moved between versions of Chrome
  if (!context?.registerTool) return undefined;

  const tools: Tool[] = [
    {
      name: 'list_label_croppers',
      description:
        'List the marketplaces whose shipping labels can be cropped here, the paper sizes and the pages of this site.',
      inputSchema: NO_INPUT,
      annotations: { readOnlyHint: true },
      execute: async () =>
        JSON.stringify({
          croppers: cropPages.map((p) => ({ marketplace: p.platform, page: urlOf(p), description: p.description })),
          paper: PRESETS.map((p) => ({ id: p.id, name: p.label, hint: p.hint })),
          otherPages: PAGES.filter((p) => p.tool !== 'crop').map((p) => ({ name: p.h1, page: urlOf(p) })),
        }),
    },
    {
      name: 'get_label_help',
      description: 'Get the steps, explanations and common questions about cropping labels of one marketplace.',
      inputSchema: MARKETPLACE_INPUT,
      annotations: { readOnlyHint: true },
      execute: async (input) => {
        const platform = readMarketplace(input);
        if (!platform) return UNKNOWN;
        const page = pageOf(platform);
        return JSON.stringify({
          page: urlOf(page),
          steps: page.steps?.items,
          about: page.sections,
          questions: page.faqs,
        });
      },
    },
    {
      name: 'open_label_cropper',
      description:
        'Open the label cropper for a marketplace. Files that are already added stay. Only the user can add the PDF.',
      inputSchema: MARKETPLACE_INPUT,
      execute: async (input) => {
        const platform = readMarketplace(input);
        if (!platform) return UNKNOWN;
        navigate(pageOf(platform).slug);
        return `Opened the cropper for ${PLATFORM_LABELS[platform]}. Ask the user to add the label PDF if there is none yet.`;
      },
    },
    {
      name: 'get_label_status',
      description:
        'See the names of the PDFs the user added, how many labels were found and the current settings. File contents are not shared.',
      inputSchema: NO_INPUT,
      annotations: { readOnlyHint: true },
      execute: async () => (controls.current ? JSON.stringify(controls.current.status()) : NOT_OPEN),
    },
    {
      name: 'set_label_options',
      description: 'Choose the paper size and whether tax invoices are removed.',
      inputSchema: {
        type: 'object',
        properties: {
          paper: { type: 'string', enum: PRESETS.map((p) => p.id) },
          removeInvoice: { type: 'boolean' },
        },
      },
      execute: async (input) => {
        if (!controls.current) return NOT_OPEN;
        const paper = PRESETS.find((p) => p.id === input?.paper)?.id;
        if (input?.paper !== undefined && !paper) {
          return `Unknown paper. Use one of: ${PRESETS.map((p) => p.id).join(', ')}`;
        }
        controls.current.set({
          ...(paper && { paper }),
          ...(typeof input?.removeInvoice === 'boolean' && { removeInvoice: input.removeInvoice }),
        });
        return 'The options are set. The print preview shows the result.';
      },
    },
    {
      name: 'download_labels',
      description: 'Save the cropped labels as one PDF on the device of the user.',
      inputSchema: NO_INPUT,
      execute: async () => {
        if (!controls.current) return NOT_OPEN;
        const saved = await controls.current.download();
        return saved
          ? `Saved ${saved} labels as a PDF.`
          : 'Nothing was saved. Ask the user to add a label PDF, or check the message on the page.';
      },
    },
  ];

  const controller = new AbortController();
  for (const tool of tools) {
    Promise.resolve(context.registerTool(tool, { signal: controller.signal })).catch(() => {});
  }
  return () => controller.abort();
}
