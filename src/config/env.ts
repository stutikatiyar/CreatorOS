
/**
 * CreatorOS centralized frontend configuration.
 *
 * Validates and normalizes environment variables
 * before they are consumed by application services.
 */

function validateApiBaseUrl(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(
      "Missing required environment variable: VITE_API_BASE_URL",
    );
  }

  let url: URL;

  try {
    url = new URL(value.trim());
  } catch {
    throw new Error(
      "VITE_API_BASE_URL must be a valid absolute URL.",
    );
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(
      "VITE_API_BASE_URL must use HTTP or HTTPS.",
    );
  }

  if (url.username || url.password || url.search || url.hash) {
    throw new Error(
      "VITE_API_BASE_URL must not contain credentials, query parameters or fragments.",
    );
  }

  if (import.meta.env.PROD && url.protocol !== "https:") {
    throw new Error(
      "Production API requests must use HTTPS.",
    );
  }

  return url.toString().replace(/\/+$/, "");
}

export const env = Object.freeze({
  API_BASE_URL: validateApiBaseUrl(
    import.meta.env.VITE_API_BASE_URL,
  ),

  MODE: import.meta.env.MODE,

  IS_DEVELOPMENT: import.meta.env.DEV,

  IS_PRODUCTION: import.meta.env.PROD,
});
