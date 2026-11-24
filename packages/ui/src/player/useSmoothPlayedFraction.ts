import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** Fraction delta large enough to treat as a seek (not transport drift). */
const SEEK_THRESHOLD = 0.03;

type Options = {
  isPlaying: boolean;
  smooth: boolean;
  durationSeconds?: number;
};

/**
 * Advances progress smoothly between coarse transport ticks without snapping backward
 * when extrapolation runs slightly ahead of the next host position report.
 *
 * Writes straight to the DOM through `apply` on every animation frame. It must not set
 * React state per frame: a continuous stream of updates starves transition renders
 * (route navigation), so the UI would freeze while music plays.
 */
export function useSmoothPlayedFraction<T extends HTMLElement>(
  elRef: RefObject<T | null>,
  targetFraction: number,
  apply: (el: T, fraction: number) => void,
  { isPlaying, smooth, durationSeconds }: Options,
): void {
  const target = Math.min(1, Math.max(0, targetFraction));
  const displayRef = useRef(target);
  const anchorRef = useRef({ fraction: target, time: performance.now() });
  const prevTargetRef = useRef(target);
  const applyRef = useRef(apply);
  applyRef.current = apply;

  const write = (fraction: number) => {
    displayRef.current = fraction;
    const el = elRef.current;
    if (el) applyRef.current(el, fraction);
  };

  useLayoutEffect(() => {
    const prevTarget = prevTargetRef.current;
    prevTargetRef.current = target;
    anchorRef.current = { fraction: target, time: performance.now() };
    const prev = displayRef.current;
    if (!smooth || !isPlaying) {
      write(target);
      return;
    }
    if (Math.abs(target - prevTarget) > SEEK_THRESHOLD || target < prev - 0.005) {
      write(target);
    } else {
      write(prev);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, smooth, isPlaying]);

  useEffect(() => {
    if (!smooth || !isPlaying) return;
    let raf = 0;
    const tick = () => {
      const { fraction, time } = anchorRef.current;
      const elapsed = (performance.now() - time) / 1000;
      let ideal = fraction;
      if (durationSeconds != null && durationSeconds > 0) {
        ideal = Math.min(1, fraction + elapsed / durationSeconds);
      }
      const prev = displayRef.current;
      let next: number;
      if (ideal < prev - SEEK_THRESHOLD || ideal > prev + SEEK_THRESHOLD) next = ideal;
      else next = Math.min(1, Math.max(prev, ideal));
      if (next !== prev) write(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [smooth, isPlaying, durationSeconds]);
}
