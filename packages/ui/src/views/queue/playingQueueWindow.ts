/** Fixed row height (matches a `SongItem` row: 40px cover + padding + divider) so Virtuoso can place rows without measuring the whole queue. */
export const PLAYING_QUEUE_ROW_HEIGHT = 53;

export {
  BOUNDED_LIST_WINDOW as PLAYING_QUEUE_WINDOW,
  centeredWindowStart as playingQueueWindowStart,
  nextBoundedWindowStart as nextPlayingQueueWindowStart,
} from "@ui/shared/boundedListWindow";
