import type { PlatformId } from './platforms';

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: ModelContextTool) => void;
    provideContext?: (context: Record<string, unknown>) => void;
  };
}

export function registerWebMcpTools(onSelectPlatform?: (platform: PlatformId) => void) {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as NavigatorWithModelContext;
  if (!nav.modelContext?.registerTool) return;

  try {
    nav.modelContext.registerTool({
      name: 'list_supported_platforms',
      description:
        'List all Indian e-commerce platforms supported by ViteNest LabelCrop for 4x6 thermal and A4 shipping label cropping.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => ({
        platforms: [
          'auto',
          'amazon',
          'flipkart',
          'meesho',
          'myntra',
          'ajio',
          'jiomart',
          'snapdeal',
          'glowroad',
          'custom',
        ],
        presets: ['thermal-4x6', 'a4-4up', 'a4-2up'],
      }),
    });

    nav.modelContext.registerTool({
      name: 'select_label_platform',
      description:
        'Select an Indian e-commerce platform preset in ViteNest LabelCrop (e.g., flipkart, meesho, amazon, myntra, ajio, jiomart, snapdeal, glowroad, custom).',
      inputSchema: {
        type: 'object',
        properties: {
          platform: {
            type: 'string',
            enum: [
              'auto',
              'amazon',
              'flipkart',
              'meesho',
              'myntra',
              'ajio',
              'jiomart',
              'snapdeal',
              'glowroad',
              'custom',
            ],
          },
        },
        required: ['platform'],
      },
      execute: async (input) => {
        const p = String(input.platform ?? 'auto') as PlatformId;
        onSelectPlatform?.(p);
        return { selected: p, status: 'ready' };
      },
    });
  } catch {
    // Ignore if browser's experimental WebMCP API rejects duplicate registration
  }
}
