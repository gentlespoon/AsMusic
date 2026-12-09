import type { SongItemMainProps } from "./types";
import { SongItemCover } from "./SongItemCover";
import { SongItemText } from "./SongItemText";

export function SongItemMain({
  track,
  secondary,
  noWrapSecondary,
  api,
  sources,
  coverArtId,
  fallbackCoverArtId,
  resolveCachedArtwork,
  resolveArtworkLocalFile,
  persistCachedArtwork,
  artworkCacheBump,
  artworkCacheKey,
}: SongItemMainProps) {
  return (
    <>
      <SongItemCover
        api={api}
        sources={sources}
        coverArtId={coverArtId}
        fallbackCoverArtId={fallbackCoverArtId}
        resolveCachedArtwork={resolveCachedArtwork}
        resolveArtworkLocalFile={resolveArtworkLocalFile}
        persistCachedArtwork={persistCachedArtwork}
        artworkCacheBump={artworkCacheBump}
        artworkCacheKey={artworkCacheKey}
      />
      <SongItemText
        title={track.title ?? "—"}
        secondary={secondary}
        noWrapSecondary={noWrapSecondary}
      />
    </>
  );
}
