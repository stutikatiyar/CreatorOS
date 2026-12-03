
/// <reference types="vite/client" />

/**
 * CreatorOS frontend environment variables.
 *
 * Variables prefixed with VITE_ are publicly
 * accessible in the browser.
 *
 * Never store sensitive credentials here.
 */

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
