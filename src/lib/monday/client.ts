import {
  MondayClientConfig,
  MondayGraphQLResponse,
} from "@/types/monday";
import {
  MondayApiError,
  MondayAuthenticationError,
  MondayNetworkError,
  MondayRateLimitError,
  MondayTimeoutError,
  logMondayApiError,
} from "./errors";

/**
 * Reusable monday.com GraphQL API Client
 * Features: Connection management, retry logic, timeout handling, and structured error handling.
 */
export class MondayGraphQLClient {
  private readonly apiToken: string;
  private readonly apiUrl: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly retryBackoffMs: number;

  constructor(config: MondayClientConfig = {}) {
    this.apiToken =
      config.apiToken || process.env.MONDAY_API_TOKEN || "";
    this.apiUrl =
      config.apiUrl ||
      process.env.MONDAY_API_URL ||
      "https://api.monday.com/v2";
    this.timeoutMs =
      config.timeoutMs ||
      Number(process.env.MONDAY_TIMEOUT_MS) ||
      10000;
    this.maxRetries =
      config.maxRetries !== undefined
        ? config.maxRetries
        : Number(process.env.MONDAY_MAX_RETRIES) || 3;
    this.retryBackoffMs =
      config.retryBackoffMs ||
      Number(process.env.MONDAY_RETRY_BACKOFF_MS) ||
      1000;
  }

  /**
   * Helper to ensure valid token presence.
   */
  private validateCredentials(): void {
    if (!this.apiToken) {
      throw new MondayAuthenticationError(
        "MONDAY_API_TOKEN environment variable or client credential token is missing."
      );
    }
  }

  /**
   * Execute a GraphQL query or mutation against monday.com API.
   */
  public async query<T = unknown>(
    queryStr: string,
    variables?: Record<string, unknown>
  ): Promise<MondayGraphQLResponse<T>> {
    this.validateCredentials();

    let attempt = 0;
    let lastError: Error | null = null;

    while (attempt <= this.maxRetries) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await fetch(this.apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: this.apiToken,
            "API-Version": "2023-10",
          },
          body: JSON.stringify({ query: queryStr, variables }),
          signal: controller.signal,
          cache: "no-store",
        });

        clearTimeout(timeoutId);

        // Handle HTTP Status Errors
        if (!response.ok) {
          const statusCode = response.status;

          if (statusCode === 401 || statusCode === 403) {
            throw new MondayAuthenticationError(
              `monday.com API authentication failed with status ${statusCode}`
            );
          }

          if (statusCode === 429) {
            const retryAfterHeader = response.headers.get("Retry-After");
            const retryAfterSeconds = retryAfterHeader
              ? parseInt(retryAfterHeader, 10)
              : undefined;
            throw new MondayRateLimitError(retryAfterSeconds, attempt);
          }

          if (statusCode >= 500 && statusCode < 600) {
            throw new MondayApiError(
              `monday.com API server error: HTTP ${statusCode}`,
              { statusCode, retryAttempts: attempt }
            );
          }

          const errorText = await response.text().catch(() => "");
          throw new MondayApiError(
            `monday.com API HTTP request failed (${statusCode}): ${errorText}`,
            { statusCode, rawResponse: errorText, retryAttempts: attempt }
          );
        }

        const json: MondayGraphQLResponse<T> = await response.json();

        // Handle GraphQL Level Errors
        if (json.errors && json.errors.length > 0) {
          const firstErrorMsg = json.errors[0]?.message || "GraphQL Error";

          // Check if GraphQL error is rate limit related
          if (
            firstErrorMsg.toLowerCase().includes("rate limit") ||
            firstErrorMsg.toLowerCase().includes("complexity budget")
          ) {
            throw new MondayRateLimitError(undefined, attempt);
          }

          throw new MondayApiError(
            `monday.com GraphQL Error: ${firstErrorMsg}`,
            {
              graphqlErrors: json.errors,
              rawResponse: json,
              retryAttempts: attempt,
            }
          );
        }

        return json;
      } catch (err: unknown) {
        clearTimeout(timeoutId);

        let processedError: Error;

        if (
          err instanceof Error &&
          (err.name === "AbortError" || err.name === "TimeoutError")
        ) {
          processedError = new MondayTimeoutError(this.timeoutMs, attempt);
        } else if (err instanceof MondayApiError) {
          processedError = err;
        } else if (err instanceof Error) {
          processedError = new MondayNetworkError(err, attempt);
        } else {
          processedError = new MondayApiError("An unknown error occurred", {
            retryAttempts: attempt,
          });
        }

        lastError = processedError;

        // Determine if retry is eligible
        const isRetryable =
          processedError instanceof MondayTimeoutError ||
          processedError instanceof MondayNetworkError ||
          processedError instanceof MondayRateLimitError ||
          (processedError instanceof MondayApiError &&
            processedError.statusCode !== undefined &&
            processedError.statusCode >= 500);

        if (attempt < this.maxRetries && isRetryable) {
          attempt++;
          // Exponential backoff with jitter
          const backoff =
            this.retryBackoffMs * Math.pow(2, attempt - 1) +
            Math.random() * 200;

          logMondayApiError(
            processedError,
            `Retrying monday.com request (Attempt ${attempt}/${this.maxRetries}) in ${Math.round(
              backoff
            )}ms`
          );

          await new Promise((resolve) => setTimeout(resolve, backoff));
          continue;
        }

        // Exhausted retries or non-retryable error
        logMondayApiError(processedError, "MondayGraphQLClient.query");
        throw processedError;
      }
    }

    throw (
      lastError ||
      new MondayApiError("Request failed after maximum retry attempts", {
        retryAttempts: attempt,
      })
    );
  }
}
