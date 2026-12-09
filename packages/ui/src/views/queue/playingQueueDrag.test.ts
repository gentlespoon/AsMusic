import { describe, expect, it } from "vitest";
import { dragAutoScrollSpeed, dragRowShift, dragTargetIndex } from "./playingQueueDrag";
import { PLAYING_QUEUE_ROW_HEIGHT as H } from "./playingQueueWindow";

describe("dragTargetIndex", () => {
  it("maps pointer + scroll to an absolute index and clamps", () => {
    const base = { scrollerTop: 100, windowStart: 10, length: 50 };
    expect(dragTargetIndex({ ...base, pointerY: 100, scrollTop: 0 })).toBe(10);
    expect(dragTargetIndex({ ...base, pointerY: 100 + H * 2.5, scrollTop: H })).toBe(13);
    expect(dragTargetIndex({ ...base, pointerY: 0, scrollTop: 0 })).toBe(10 - 2);
    expect(dragTargetIndex({ ...base, pointerY: 99999, scrollTop: 0 })).toBe(49);
  });
});

describe("dragRowShift", () => {
  it("shifts rows between from and to", () => {
    expect(dragRowShift(3, null)).toBe(0);
    expect(dragRowShift(3, { from: 1, to: 4 })).toBe(-H);
    expect(dragRowShift(1, { from: 1, to: 4 })).toBe(0);
    expect(dragRowShift(5, { from: 1, to: 4 })).toBe(0);
    expect(dragRowShift(2, { from: 4, to: 2 })).toBe(H);
    expect(dragRowShift(4, { from: 4, to: 2 })).toBe(0);
  });
});

describe("dragAutoScrollSpeed", () => {
  it("scrolls near edges only", () => {
    expect(dragAutoScrollSpeed(300, 0, 600)).toBe(0);
    expect(dragAutoScrollSpeed(0, 0, 600)).toBeLessThan(0);
    expect(dragAutoScrollSpeed(600, 0, 600)).toBeGreaterThan(0);
  });
});
