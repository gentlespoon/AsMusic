import type { Child } from "subsonic-api";
import type { PlayerQueueItem } from "@ui/player/core/types";

/** Minimal `Child` snapshot of a queue row so it can render through `SongItem`. */
export function queueItemToChild(item: PlayerQueueItem): Child {
  return {
    id: item.trackId,
    isDir: false,
    title: item.title,
    artist: item.artist,
    album: item.album,
    duration: item.durationSeconds,
    suffix: item.suffix,
    bitRate: item.bitRate,
    coverArt: item.coverArtId,
  };
}
