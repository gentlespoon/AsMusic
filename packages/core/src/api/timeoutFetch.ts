/** Default wait for response headers before giving up (spotty cellular can stall indefinitely). */
export const DEFAULT_API_TIMEOUT_MS = 12_000;

/**
 * Wraps fetch so a stalled request rejects after `timeoutMs`. The timer covers only the wait
 * for response headers, so large bodies (cover art, downloads) are not cut off mid-transfer.
 * A caller-provided `signal` still aborts the request.
 */
export function createTimeoutFetch(
  timeoutMs: number = DEFAULT_API_TIMEOUT_MS,
  baseFetch: typeof fetch = (...args) => fetch(...args)
): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const outer = init?.signal;
    const onOuterAbort = () => controller.abort(outer?.reason);
    if (outer) {
      if (outer.aborted) controller.abort(outer.reason);
      else outer.addEventListener('abort', onOuterAbort, { once: true });
    }
    const timer = setTimeout(
      () => controller.abort(new Error(`Request timed out after ${timeoutMs}ms`)),
      timeoutMs
    );
    return baseFetch(input, { ...init, signal: controller.signal }).finally(() => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onOuterAbort);
    });
  };
}
