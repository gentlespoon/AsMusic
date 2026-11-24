import { PLAYING_QUEUE_ROW_HEIGHT } from "./playingQueueWindow";

export const PLAYING_QUEUE_LONG_PRESS_MS = 350;
export const PLAYING_QUEUE_LONG_PRESS_SLOP_PX = 8;
export const PLAYING_QUEUE_AUTOSCROLL_EDGE_PX = 56;
export const PLAYING_QUEUE_AUTOSCROLL_MAX_PX = 18;

/** Absolute queue index under the pointer, clamped to the queue. */
export function dragTargetIndex(args: {
  pointerY: number;
  scrollerTop: number;
  scrollTop: number;
  windowStart: number;
  length: number;
}): number {
  const local = Math.floor(
    (args.pointerY - args.scrollerTop + args.scrollTop) / PLAYING_QUEUE_ROW_HEIGHT,
  );
  return Math.max(0, Math.min(args.length - 1, args.windowStart + local));
}

/** Vertical shift (px) that makes room for the dragged row, or 0. */
export function dragRowShift(
  index: number,
  drag: { from: number; to: number } | null,
): number {
  if (!drag || index === drag.from) return 0;
  const h = PLAYING_QUEUE_ROW_HEIGHT;
  if (drag.from < drag.to && index > drag.from && index <= drag.to) return -h;
  if (drag.from > drag.to && index >= drag.to && index < drag.from) return h;
  return 0;
}

/** Scroll speed (px/frame) when the pointer is near a scroller edge. */
export function dragAutoScrollSpeed(
  pointerY: number,
  top: number,
  bottom: number,
): number {
  const edge = PLAYING_QUEUE_AUTOSCROLL_EDGE_PX;
  const max = PLAYING_QUEUE_AUTOSCROLL_MAX_PX;
  if (pointerY < top + edge) {
    return -Math.min(max, ((top + edge - pointerY) / edge) * max);
  }
  if (pointerY > bottom - edge) {
    return Math.min(max, ((pointerY - (bottom - edge)) / edge) * max);
  }
  return 0;
}
