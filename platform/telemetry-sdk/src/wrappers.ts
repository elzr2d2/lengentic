import { MAX_NAME_LENGTH } from '@lengentic/shared';

/** What a wrapped host call did. */
export type Settled =
  { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly error: unknown };

/** Runs telemetry work and swallows anything it throws (SDK README: silent means silent). */
export function quietly(work: () => void): void {
  try {
    work();
  } catch {
    // Telemetry must never change the host's control flow.
  }
}

function thenOf(value: unknown): ((...args: unknown[]) => unknown) | undefined {
  try {
    if ((typeof value !== 'object' && typeof value !== 'function') || value === null)
      return undefined;
    const then = (value as { then?: unknown }).then;
    return typeof then === 'function' ? (then as (...args: unknown[]) => unknown) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Calls `fn`, reports how it settled to `done`, and hands back exactly what the host would
 * have seen: the same value, or the same error re-thrown. Async results are observed by
 * chaining, so an unawaited rejection stays unhandled for the host as it would without us.
 */
export function settle<T>(fn: () => T, done: (outcome: Settled) => void): T {
  let result: T;
  try {
    result = fn();
  } catch (error) {
    quietly(() => done({ ok: false, error }));
    throw error;
  }

  const then = thenOf(result);
  if (then === undefined) {
    quietly(() => done({ ok: true, value: result }));
    return result;
  }
  try {
    return then.call(
      result,
      (value: unknown) => {
        quietly(() => done({ ok: true, value }));
        return value;
      },
      (error: unknown) => {
        quietly(() => done({ ok: false, error }));
        throw error;
      },
    ) as T;
  } catch {
    // A thenable whose `then` throws: give the host its own object back, unobserved.
    return result;
  }
}

/** `error.recorded`'s `type` and `message`, read without ever throwing. */
export function errorFields(error: unknown): { type: string; message: string } {
  let type = 'Error';
  let message = '[unreadable error]';
  try {
    type = error instanceof Error ? String(error.name) : typeof error;
  } catch {
    // keep default
  }
  try {
    message = error instanceof Error ? String(error.message) : String(error);
  } catch {
    // keep default
  }
  return { type: type.length > 0 ? type.slice(0, MAX_NAME_LENGTH) : 'Error', message };
}
