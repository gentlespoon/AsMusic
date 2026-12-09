import { memo } from "react";
import type { LibraryArtworkCacheRow, SubsonicAPI } from "@asmusic/core";
import { ListItemAvatar } from "@mui/material";
import { CoverArtThumb } from "@ui/shared/CoverArtThumb";
import { CoverArtPlaceholder } from "@ui/shared/CoverArtPlaceholder";
import type { CoverArtSources } from "@ui/shared/coverArt";
import type { PersistCachedArtwork } from "@ui/shared/libraryArtworkCacheAccess";
import { COVER_SIZE } from "./constants";

type SongItemCoverProps = {
  api: SubsonicAPI | null;
  sources?: CoverArtSources;
  coverArtId?: string;
  fallbackCoverArtId?: string;
  resolveCachedArtwork?: (
    coverArtId: string,
  ) => Promise<LibraryArtworkCacheRow | null>;
  resolveArtworkLocalFile?: (
    coverArtId: string,
  ) => Promise<{ localFilePath: string; mimeType: string } | null>;
  persistCachedArtwork?: PersistCachedArtwork;
  artworkCacheBump: number;
  artworkCacheKey?: string;
};

const coverSx = {
  width: COVER_SIZE,
  height: COVER_SIZE,
  borderRadius: 1,
  overflow: "hidden",
} as const;

function SongItemCoverImpl({
  api,
  sources,
  coverArtId,
  fallbackCoverArtId,
  resolveCachedArtwork,
  resolveArtworkLocalFile,
  persistCachedArtwork,
  artworkCacheBump,
  artworkCacheKey,
}: SongItemCoverProps) {

  return (
    <ListItemAvatar sx={{ minWidth: 48 }}>
      {coverArtId ? (
        <CoverArtThumb
          api={api ?? undefined}
          sources={sources}
          coverArtId={coverArtId}
          fallbackCoverArtId={fallbackCoverArtId}
          resolveCachedArtwork={resolveCachedArtwork}
          resolveArtworkLocalFile={resolveArtworkLocalFile}
          persistCachedArtwork={persistCachedArtwork}
          artworkCacheBump={artworkCacheBump}
          artworkCacheKey={artworkCacheKey}
          size={48}
          label=""
          sx={coverSx}
        />
      ) : (
        <CoverArtPlaceholder sx={coverSx} />
      )}
    </ListItemAvatar>
  );
}

/**
 * Re-renders only when what the thumb shows can change. List rows pass the artwork
 * resolvers as fresh closures each render; they are pure functions of the cover id and
 * library scope (both covered by `coverArtId` and `artworkCacheKey`), and `CoverArtThumb`
 * reads them through a ref when a load starts, so their identity is ignored here.
 */
export const SongItemCover = memo(
  SongItemCoverImpl,
  (a, b) =>
    a.api === b.api &&
    a.sources === b.sources &&
    a.coverArtId === b.coverArtId &&
    a.fallbackCoverArtId === b.fallbackCoverArtId &&
    a.artworkCacheBump === b.artworkCacheBump &&
    a.artworkCacheKey === b.artworkCacheKey &&
    Boolean(a.resolveArtworkLocalFile) === Boolean(b.resolveArtworkLocalFile) &&
    Boolean(a.persistCachedArtwork) === Boolean(b.persistCachedArtwork),
);
