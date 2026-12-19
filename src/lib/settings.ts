/** Set in the environment settings of the host. The server writes them into every page as window.__SITE__. */
export interface SiteSettings {
  vitenestKey: string;
  gtmId: string;
  vitenestOrigin: string;
}

declare global {
  interface Window {
    __SITE__?: SiteSettings;
  }
}

export const settings: SiteSettings = {
  vitenestKey: '',
  gtmId: '',
  vitenestOrigin: 'https://vitenest.com',
  ...(typeof window === 'undefined' ? undefined : window.__SITE__),
};
