/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEFAULT_UI_LOCALE?: string;
  /** Enable Aj chat-first routing and public /about on an additional preview host. */
  readonly VITE_AJ_PUBLIC_LANDING?: string;
  /** Public HTTPS guest chat endpoint. Defaults to /api/aj/guest. */
  readonly VITE_AJ_GUEST_ENDPOINT?: string;
  /** Direct HTTPS URL of the verified Aj Windows installer, when published. */
  readonly VITE_AJ_WINDOWS_DOWNLOAD_URL?: string;
  /** Build id (`YYYYMMDDHHMMSS`) of a production build; empty on the dev server. */
  readonly RAKAZO_BUILD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.po" {
  export const messages: Record<string, unknown>;
}
