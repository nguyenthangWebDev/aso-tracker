// Rate limiting + retry helpers. Store errors must never crash the whole job.

export type SleepFn = (ms: number) => Promise<void>;

export const sleep: SleepFn = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Error worth retrying (403/429/5xx/timeout/network). */
export class RetryableError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'RetryableError';
  }
}

export function isRetryableStatus(status: number): boolean {
  return status === 403 || status === 408 || status === 429 || status >= 500;
}

/**
 * Guarantees at least `minIntervalMs` between the START of two calls.
 * Calls are serialized: one at a time, in order.
 */
export class RateLimiter {
  private last = Number.NEGATIVE_INFINITY;
  private chain: Promise<unknown> = Promise.resolve();
  requests = 0;

  constructor(
    readonly minIntervalMs: number,
    private readonly sleepFn: SleepFn = sleep,
    private readonly now: () => number = Date.now,
  ) {}

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    const run = async (): Promise<T> => {
      const wait = this.last + this.minIntervalMs - this.now();
      if (wait > 0) await this.sleepFn(wait);
      this.last = this.now();
      this.requests++;
      return fn();
    };
    const result = this.chain.then(run, run);
    // Keep the chain alive even if this call fails.
    this.chain = result.catch(() => undefined);
    return result;
  }
}

export const DEFAULT_BACKOFF_MS = [10_000, 30_000, 60_000] as const;

export interface RetryOptions {
  delaysMs?: readonly number[];
  sleepFn?: SleepFn;
  isRetryable?: (err: unknown) => boolean;
  onRetry?: (err: unknown, attempt: number, delayMs: number) => void;
  /** Random extra delay as a fraction of the base delay (default 0.2). */
  jitter?: number;
}

/** Run fn; on retryable error wait 10s → 30s → 60s and try again (3 retries). */
export async function withRetry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const delays = opts.delaysMs ?? DEFAULT_BACKOFF_MS;
  const sleepFn = opts.sleepFn ?? sleep;
  const isRetryable = opts.isRetryable ?? ((e: unknown) => e instanceof RetryableError);
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const base = delays[attempt];
      if (base === undefined || !isRetryable(err)) throw err;
      const delay = Math.round(base * (1 + Math.random() * (opts.jitter ?? 0.2)));
      opts.onRetry?.(err, attempt + 1, delay);
      await sleepFn(delay);
    }
  }
}

/** fetch() with a timeout; network errors and timeouts become RetryableError. */
export async function fetchWithTimeout(url: string, timeoutMs = 20_000, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    throw new RetryableError(`network error: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** Reject with a RetryableError if `p` does not settle within `ms`. */
export function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new RetryableError(`${label}: timed out after ${ms / 1000}s`)), ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}
