import { useMemo, useRef } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ActionMap = Record<string, (...args: any[]) => any>;

/**
 * Returns an object with the same functions, but with identities that never change.
 * Each call forwards to the latest implementation, so callers always see current state.
 * The set of keys must stay the same across renders.
 */
export function useStableActions<T extends ActionMap>(actions: T): T {
  const latest = useRef(actions);
  latest.current = actions;
  return useMemo(() => {
    const out: ActionMap = {};
    for (const key of Object.keys(latest.current)) {
      out[key] = (...args: unknown[]) => latest.current[key]!(...args);
    }
    return out as T;
  }, []);
}
