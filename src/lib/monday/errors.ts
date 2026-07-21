import { MondayGraphQLErrorPayload } from "@/types/monday";

/**
 * Base custom error class for monday.com API operations.
 */
export class MondayApiError extends Error {
  public readonly statusCode?: number;
  public readonly graphqlErrors?: MondayGraphQLErrorPayload[];
  public readonly rawResponse?: unknown;
  public readonly retryAttempts: number;

  constructor(
    message: string,
    options?: {
      statusCode?: number;
      graphqlErrors?: MondayGraphQLErrorPayload[];
      rawResponse?: unknown;
      retryAttempts?: number;
    }
  ) {
    super(message);
    this.name = "MondayApiError";
    this.statusCode = options?.statusCode;
    this.graphqlErrors = options?.graphqlErrors;
    this.rawResponse = options?.rawResponse;
    this.retryAttempts = options?.retryAttempts ?? 0;

    // Preserve stack trace in Node.js environments
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Raised when a request to monday.com API exceeds the configured timeout threshold.
 */
export class MondayTimeoutError extends MondayApiError {
  public readonly timeoutMs: number;

  constructor(timeoutMs: number, retryAttempts = 0) {
    super(`monday.com API request timed out after ${timeoutMs}ms`, {
      statusCode: 408,
      retryAttempts,
    });
    this.name = "MondayTimeoutError";
    this.timeoutMs = timeoutMs;
  }
}

/**
 * Raised when monday.com API rate limits are hit (HTTP 429 or Complexity Budget errors).
 */
export class MondayRateLimitError extends MondayApiError {
  public readonly retryAfterSeconds?: number;

  constructor(retryAfterSeconds?: number, retryAttempts = 0) {
    super(
      `monday.com API rate limit exceeded.${
        retryAfterSeconds ? ` Retry after ${retryAfterSeconds}s.` : ""
      }`,
      {
        statusCode: 429,
        retryAttempts,
      }
    );
    this.name = "MondayRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Raised when authentication fails (missing token, invalid API token, 401/403).
 */
export class MondayAuthenticationError extends MondayApiError {
  constructor(message = "Invalid or missing monday.com API token") {
    super(message, { statusCode: 401 });
    this.name = "MondayAuthenticationError";
  }
}

/**
 * Raised on transient network connectivity issues or failed HTTP fetches.
 */
export class MondayNetworkError extends MondayApiError {
  constructor(originalError: Error, retryAttempts = 0) {
    super(`monday.com network error: ${originalError.message}`, {
      retryAttempts,
    });
    this.name = "MondayNetworkError";
  }
}

/**
 * Meaningful structured logger helper for API errors.
 */
export function logMondayApiError(error: unknown, context = "monday.com API"): void {
  const timestamp = new Date().toISOString();

  if (error instanceof MondayApiError) {
    console.error(`[${timestamp}] [ERROR] [${context}] ${error.name}: ${error.message}`, {
      name: error.name,
      statusCode: error.statusCode,
      retryAttempts: error.retryAttempts,
      graphqlErrors: error.graphqlErrors,
    });
  } else if (error instanceof Error) {
    console.error(`[${timestamp}] [ERROR] [${context}] ${error.name}: ${error.message}`, {
      stack: error.stack,
    });
  } else {
    console.error(`[${timestamp}] [ERROR] [${context}] Unknown error:`, error);
  }
}
