import { memo, useMemo } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { SongItem } from "@ui/shared/songItem";
import { usePlayerMiniBarCoverApi } from "@ui/player/miniBar/usePlayerMiniBarCoverApi";
import { usePlayerCoverArt } from "@ui/player/shared/usePlayerCoverArt";
import type { PlayerQueueItem } from "@ui/player/core/types";
import { queueItemToChild } from "./queueItemToChild";
import { PLAYING_QUEUE_ROW_HEIGHT } from "./playingQueueWindow";

export type PlayingQueueViewRowProps = {
  item: PlayerQueueItem;
  index: number;
  selected: boolean;
  onPlayIndex: (index: number) => void;
  onPlayNextIndex: (index: number) => void;
  onDuplicateIndex: (index: number) => void;
  onRemoveIndex: (index: number) => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>, index: number, rowId: string) => void;
  /** Vertical offset (px) while another row is being dragged past this one. */
  shiftY: number;
  dragging: boolean;
};

export const PlayingQueueViewRow = memo(function PlayingQueueViewRow({
  item,
  index,
  selected,
  onPlayIndex,
  onPlayNextIndex,
  onDuplicateIndex,
  onRemoveIndex,
  onPointerDown,
  shiftY,
  dragging,
}: PlayingQueueViewRowProps) {
  const api = usePlayerMiniBarCoverApi(item);
  const cover = usePlayerCoverArt(item, api);
  const track = useMemo(() => queueItemToChild(item), [item]);
  return (
    <SongItem
      track={track}
      api={api}
      sources={cover.sources}
      coverArtId={cover.coverArtId}
      fallbackCoverArtId={cover.fallbackCoverArtId}
      artworkCacheBump={cover.artworkCacheBump}
      artworkCacheKey={cover.artworkCacheKey}
      includeAlbumInSecondary
      selected={selected}
      onClick={() => onPlayIndex(index)}
      onPlayNext={() => onPlayNextIndex(index)}
      onAppendToQueue={() => onDuplicateIndex(index)}
      onRemoveFromQueue={() => onRemoveIndex(index)}
      rootProps={{
        "data-queue-row-id": item.rowId,
        onPointerDown: (e) => onPointerDown(e, index, item.rowId),
        style: shiftY ? { transform: `translateY(${shiftY}px)` } : undefined,
        sx: {
          position: "relative",
          zIndex: dragging ? 2 : 0,
          // Opaque only while dragging, so the lifted row hides the rows beneath it.
          bgcolor: dragging ? "background.default" : undefined,
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          transition: dragging ? "none" : "transform 120ms ease",
          boxShadow: dragging ? 6 : 0,
          boxSizing: "border-box",
          height: PLAYING_QUEUE_ROW_HEIGHT,
          maxHeight: PLAYING_QUEUE_ROW_HEIGHT,
          overflow: "hidden",
        },
      }}
    />
  );
});
