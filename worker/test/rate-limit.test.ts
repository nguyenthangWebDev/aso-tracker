import { describe, expect, it } from 'vitest';
import { RateLimiter, RetryableError, withRetry, isRetryableStatus } from '../src/rate-limit';

function fakeClock() {
  let t = 1_000_000;
  const sleeps: number[] = [];
  return {
    now: () => t,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      t += ms;
    },
    advance: (ms: number) => {
      t += ms;
    },
    sleeps,
  };
}

describe('RateLimiter', () => {
  it('keeps at least minInterval between calls, in order', async () => {
    const c = fakeClock();
    const limiter = new RateLimiter(3500, c.sleep, c.now);
    const order: number[] = [];
    await Promise.all([1, 2, 3].map((n) => limiter.schedule(async () => order.push(n))));
    expect(order).toEqual([1, 2, 3]);
    expect(c.sleeps).toEqual([3500, 3500]);
    expect(limiter.requests).toBe(3);
  });

  it('does not wait if enough time has passed', async () => {
    const c = fakeClock();
    const limiter = new RateLimiter(2000, c.sleep, c.now);
    await limiter.schedule(async () => 1);
    c.advance(1500);
    await limiter.schedule(async () => 2);
    expect(c.sleeps).toEqual([500]);
  });

  it('a failed call does not break the queue', async () => {
    const c = fakeClock();
    const limiter = new RateLimiter(10, c.sleep, c.now);
    await expect(limiter.schedule(async () => { throw new Error('x'); })).rejects.toThrow('x');
    await expect(limiter.schedule(async () => 'ok')).resolves.toBe('ok');
  });
});

describe('withRetry', () => {
  it('retries retryable errors with 10s → 30s → 60s then gives up', async () => {
    const c = fakeClock();
    let calls = 0;
    await expect(
      withRetry(async () => {
        calls++;
        throw new RetryableError('403', 403);
      }, { jitter: 0, sleepFn: c.sleep }),
    ).rejects.toThrow('403');
    expect(calls).toBe(4);
    expect(c.sleeps).toEqual([10_000, 30_000, 60_000]);
  });

  it('succeeds after a retry', async () => {
    const c = fakeClock();
    let calls = 0;
    const v = await withRetry(async () => {
      if (++calls < 2) throw new RetryableError('429', 429);
      return 'ok';
    }, { jitter: 0, sleepFn: c.sleep });
    expect(v).toBe('ok');
    expect(c.sleeps).toEqual([10_000]);
  });

  it('does not retry other errors', async () => {
    const c = fakeClock();
    let calls = 0;
    await expect(withRetry(async () => { calls++; throw new Error('404'); }, { jitter: 0, sleepFn: c.sleep })).rejects.toThrow();
    expect(calls).toBe(1);
  });

  it('classifies statuses', () => {
    expect([403, 429, 500, 503, 408].every(isRetryableStatus)).toBe(true);
    expect([400, 404].some(isRetryableStatus)).toBe(false);
  });
});
