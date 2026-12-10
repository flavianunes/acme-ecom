import type { z } from "zod";

export type ApiErrorKind = "http" | "network" | "contract";

/**
 * Typed error for the boundary with external APIs.
 * - `http`: the API answered with an error status (`status` is set);
 * - `network`: the request did not complete (offline, DNS, timeout);
 * - `contract`: a response arrived but does not match the expected schema.
 */
export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    message: string,
    readonly kind: ApiErrorKind,
    readonly status?: number,
    options?: { cause?: unknown },
  ) {
    super(message, options);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export const DEFAULT_TIMEOUT_MS = 8_000;

export type FetchJsonInit = RequestInit & {
  /** Maximum request time, including reading the body. */
  timeoutMs?: number;
};

/**
 * `fetch` + Zod validation. Guarantees that nothing outside the contract
 * reaches the app and that every failure becomes an `ApiError` with a known `kind`.
 */
export async function fetchJson<Schema extends z.ZodType>(
  url: string | URL,
  schema: Schema,
  init: FetchJsonInit = {},
): Promise<z.output<Schema>> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal, headers, ...rest } = init;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  const target = String(url);

  let response: Response;
  try {
    response = await fetch(target, {
      ...rest,
      headers: { Accept: "application/json", ...headers },
      signal: requestSignal,
    });
  } catch (error) {
    const message = timeoutSignal.aborted
      ? `Timed out after ${timeoutMs} ms on ${target}`
      : `Network failure on ${target}`;
    throw new ApiError(message, "network", undefined, { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(`HTTP ${response.status} on ${target}`, "http", response.status);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (timeoutSignal.aborted) {
      throw new ApiError(
        `Timed out after ${timeoutMs} ms on ${target}`,
        "network",
        undefined,
        {
          cause: error,
        },
      );
    }
    throw new ApiError(`Response is not JSON on ${target}`, "contract", response.status, {
      cause: error,
    });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(
      `Response does not match the contract on ${target}`,
      "contract",
      response.status,
      {
        cause: parsed.error,
      },
    );
  }

  return parsed.data;
}
