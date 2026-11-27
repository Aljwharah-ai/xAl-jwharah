/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEFAULT_UI_LOCALE?: string;
  /** Enable the Aj public landing on an additional host, such as an isolated preview. */
  readonly VITE_AJ_PUBLIC_LANDING?: string;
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
