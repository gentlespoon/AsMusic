import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import {
  PLAYING_QUEUE_LONG_PRESS_MS,
  PLAYING_QUEUE_LONG_PRESS_SLOP_PX,
  dragAutoScrollSpeed,
  dragTargetIndex,
} from "./playingQueueDrag";

export type PlayingQueueDragState = { from: number; to: number; rowId: string };

type Args = {
  scrollerRef: RefObject<HTMLElement | null>;
  windowStartRef: RefObject<number>;
  lengthRef: RefObject<number>;
  onReorder: (from: number, to: number) => void;
};

/** Long-press a row, then drag vertically to reorder. Rows carry `data-queue-row-id`. */
export function usePlayingQueueDrag({
  scrollerRef,
  windowStartRef,
  lengthRef,
  onReorder,
}: Args) {
  const [drag, setDrag] = useState<PlayingQueueDragState | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const reorderRef = useRef(onReorder);
  reorderRef.current = onReorder;

  useEffect(() => () => cleanupRef.current?.(), []);

  const onRowPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, index: number, rowId: string) => {
      if (e.button !== 0 || cleanupRef.current) return;
      if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
      const row = e.currentTarget;
      const startY = e.clientY;
      const startX = e.clientX;
      const pointerId = e.pointerId;
      let pointerY = startY;
      let active = false;
      let to = index;
      let translate = 0;
      let grabOffset = 0;
      let raf = 0;

      const rowEl = () =>
        scrollerRef.current?.querySelector<HTMLElement>(
          `[data-queue-row-id="${CSS.escape(rowId)}"]`,
        ) ?? row;

      const frame = () => {
        raf = requestAnimationFrame(frame);
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const rect = scroller.getBoundingClientRect();
        scroller.scrollTop += dragAutoScrollSpeed(pointerY, rect.top, rect.bottom);
        const next = dragTargetIndex({
          pointerY,
          scrollerTop: rect.top,
          scrollTop: scroller.scrollTop,
          windowStart: windowStartRef.current ?? 0,
          length: lengthRef.current ?? 0,
        });
        if (next !== to) {
          to = next;
          setDrag({ from: index, to, rowId });
        }
        const el = rowEl();
        const naturalTop = el.getBoundingClientRect().top - translate;
        translate = pointerY - grabOffset - naturalTop;
        el.style.transform = `translateY(${translate}px)`;
      };

      const blockTouchScroll = (ev: TouchEvent) => ev.preventDefault();
      const blockContextMenu = (ev: Event) => ev.preventDefault();
      const swallowClick = (ev: MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
      };

      const stop = (commit: boolean) => {
        clearTimeout(timer);
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("touchmove", blockTouchScroll);
        window.removeEventListener("contextmenu", blockContextMenu);
        cleanupRef.current = null;
        if (active) {
          const el = rowEl();
          el.style.transform = "";
          el.releasePointerCapture?.(pointerId);
          window.addEventListener("click", swallowClick, { capture: true, once: true });
          setTimeout(() => window.removeEventListener("click", swallowClick, true), 100);
          setDrag(null);
          if (commit && to !== index) reorderRef.current(index, to);
        }
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        pointerY = ev.clientY;
        if (
          !active &&
          Math.hypot(ev.clientX - startX, ev.clientY - startY) >
            PLAYING_QUEUE_LONG_PRESS_SLOP_PX
        ) {
          stop(false);
        }
      };
      const onUp = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) stop(true);
      };
      const onCancel = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) stop(false);
      };

      const timer = setTimeout(() => {
        active = true;
        grabOffset = startY - row.getBoundingClientRect().top;
        row.setPointerCapture?.(pointerId);
        window.addEventListener("touchmove", blockTouchScroll, { passive: false });
        navigator.vibrate?.(10);
        setDrag({ from: index, to: index, rowId });
        raf = requestAnimationFrame(frame);
      }, PLAYING_QUEUE_LONG_PRESS_MS);

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("contextmenu", blockContextMenu);
      cleanupRef.current = () => stop(false);
    },
    [scrollerRef, windowStartRef, lengthRef],
  );

  return { drag, onRowPointerDown };
}
