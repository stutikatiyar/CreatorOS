
import { env } from "../config/env";

/**
 * Supported HTTP methods.
 */
export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

/**
 * Individual FastAPI validation error.
 */
export interface ApiValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
}

/**
 * Options for an API request.
 */
export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/**
 * Error returned when the backend responds
 * with an unsuccessful HTTP status.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly validationErrors: ApiValidationError[];

  constructor(
    message: string,
    status: number,
    validationErrors: ApiValidationError[] = [],
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

/**
 * Error returned when a request cannot reach
 * the backend or complete successfully.
 */
export class ApiNetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiNetworkError";
  }
}

/**
 * Error returned when a request exceeds its timeout.
 */
export class ApiTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiTimeoutError";
  }
}

/**
 * Error returned when a successful response
 * does not contain valid expected JSON.
 */
export class ApiResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiResponseError";
  }
}

const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Check whether an unknown value is an object.
 */
function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

/**
 * Check the structure of a validation error.
 */
function isValidationError(
  value: unknown,
): value is ApiValidationError {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Array.isArray(value.loc) &&
    value.loc.every(
      (item: unknown) =>
        typeof item === "string" ||
        typeof item === "number",
    ) &&
    typeof value.msg === "string" &&
    typeof value.type === "string"
  );
}

/**
 * Convert a backend error response into
 * a structured frontend error.
 */
function createApiError(
  status: number,
  payload: unknown,
): ApiError {
  const fallbackMessage =
    `Request failed with HTTP status ${status}.`;

  if (!isRecord(payload)) {
    return new ApiError(fallbackMessage, status);
  }

  const detail = payload.detail;

  if (typeof detail === "string") {
    return new ApiError(detail, status);
  }

  if (Array.isArray(detail)) {
    const validationErrors = detail
      .filter(isValidationError)
      .map(({ loc, msg, type }) => ({
        loc,
        msg,
        type,
      }));

    if (validationErrors.length > 0) {
      return new ApiError(
        "Request validation failed.",
        status,
        validationErrors,
      );
    }
  }

  return new ApiError(fallbackMessage, status);
}

/**
 * Build a URL restricted to the configured API origin.
 */
function buildApiUrl(endpoint: string): string {
  if (
    !endpoint.startsWith("/api/") ||
    endpoint.includes("\\") ||
    endpoint.includes("#")
  ) {
    throw new Error(
      "API endpoint must be a valid path beginning with /api/.",
    );
  }

  const baseUrl = new URL(env.API_BASE_URL);
  const url = new URL(
    `${env.API_BASE_URL}${endpoint}`,
  );

  if (url.origin !== baseUrl.origin) {
    throw new Error("Invalid API request origin.");
  }

  return url.toString();
}

/**
 * Execute a JSON-based HTTP request.
 *
 * T describes the expected response type.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    headers: customHeaders,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
  } = options;

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error(
      "Request timeout must be a positive finite number.",
    );
  }

  if (method === "GET" && body !== undefined) {
    throw new Error(
      "GET requests must not contain a request body.",
    );
  }

  const url = buildApiUrl(endpoint);

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  let requestBody: string | undefined;

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);

    if (requestBody === undefined) {
      throw new Error("Request body is not JSON serializable.");
    }
  }

  const controller = new AbortController();

  let timedOut = false;

  const abortFromCaller = () => {
    controller.abort();
  };

  if (signal?.aborted) {
    controller.abort();
  } else {
    signal?.addEventListener(
      "abort",
      abortFromCaller,
      { once: true },
    );
  }

  const timeoutId = setTimeout(() => {
    if (!controller.signal.aborted) {
      timedOut = true;
      controller.abort();
    }
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: requestBody,
      credentials: "include",
      signal: controller.signal,
      redirect: "error",
    });

    const responseText = await response.text();

    let payload: unknown = undefined;

    if (responseText.length > 0) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        if (response.ok) {
          throw new ApiResponseError(
            "The server returned an invalid JSON response.",
          );
        }
      }
    }

    if (!response.ok) {
      throw createApiError(
        response.status,
        payload,
      );
    }

    if (responseText.length === 0) {
      throw new ApiResponseError(
        "The server returned an empty response.",
      );
    }

    return payload as T;
  } catch (error: unknown) {
    if (
      error instanceof ApiError ||
      error instanceof ApiResponseError
    ) {
      throw error;
    }

    if (timedOut) {
      throw new ApiTimeoutError(
        "The request timed out. Please try again.",
      );
    }

    if (signal?.aborted) {
      throw new DOMException(
        "The request was cancelled.",
        "AbortError",
      );
    }

    throw new ApiNetworkError(
      "Unable to communicate with the server.",
    );
  } finally {
    clearTimeout(timeoutId);

    signal?.removeEventListener(
      "abort",
      abortFromCaller,
    );
  }
}
