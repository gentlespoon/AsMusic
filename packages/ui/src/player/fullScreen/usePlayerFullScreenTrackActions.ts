import { useEffect, useState } from "react";
import { useT } from "@asmusic/i18n";
import { buildCoverArtSources, refetchCoverArtFromNetwork } from "@ui/shared/coverArt";
import { useLibraryBrowseCache } from "@ui/contexts";
import { useAddTrackToPlaylist } from "@ui/shared/useAddTrackToPlaylist";
import type { PlaylistCatalogRow } from "@ui/contexts/LibraryBrowseCacheContext";
import { usePlayerActions } from "@ui/contexts/PlayerContext";
import { useServerAndLibrary } from "@ui/contexts/ServerAndLibraryContext";
import { useHost } from "@ui/host/HostContext";
import type { PlayerQueueItem } from "@ui/player/core/types";
import {
  playerQueueItemArtworkScope,
  resolveCoverArtIdsToTryForQueueItem,
} from "@ui/player/shared/resolvePlayerCachedArtwork";

export type PlayerFullScreenTrackActions = {
  isStarred: boolean;
  starError: string | null;
  clearStarError: () => void;
  toggleStarred: () => void;
  addToPlaylistOpen: boolean;
  setAddToPlaylistOpen: (open: boolean) => void;
  addToPlaylistError: string | null;
  clearAddToPlaylistError: () => void;
  addToPlaylistBusy: boolean;
  canAddToPlaylist: boolean;
  playlistsForCurrentTrack: PlaylistCatalogRow[];
  addToPlaylist: (row: PlaylistCatalogRow) => void;
  canRefreshCoverArt: boolean;
  refreshCoverArtBusy: boolean;
  refreshCoverArtError: string | null;
  clearRefreshCoverArtError: () => void;
  refreshCoverArt: () => void;
};

export function usePlayerFullScreenTrackActions(
  item: PlayerQueueItem | null,
): PlayerFullScreenTrackActions {
  const t = useT();
  const host = useHost();
  const { getApiForServer } = useServerAndLibrary();
  const { patchCurrentQueueItemStarred, syncCurrentTrackNowPlayingArtwork } = usePlayerActions();
  const {
    setTrackStarred,
    notifyArtworkCached,
    artworkVersionKey,
    slices,
    albumCatalogRows,
  } = useLibraryBrowseCache();

  const [starError, setStarError] = useState<string | null>(null);
  const [addToPlaylistOpen, setAddToPlaylistOpen] = useState(false);
  const [refreshCoverArtBusy, setRefreshCoverArtBusy] = useState(false);
  const [refreshCoverArtError, setRefreshCoverArtError] = useState<string | null>(null);

  const isStarred = Boolean(item?.starred);

  const {
    playlists: playlistsForCurrentTrack,
    canAdd: canAddToPlaylist,
    busy: addToPlaylistBusy,
    error: addToPlaylistError,
    clearError: clearAddToPlaylistError,
    add: addToPlaylist,
  } = useAddTrackToPlaylist(
    item
      ? {
          serverId: item.serverId,
          serverUrl: item.serverUrl,
          username: item.username,
          libraryId: item.libraryId,
          trackId: item.trackId,
          title: item.title,
          artist: item.artist,
          album: item.album,
          coverArtId: item.coverArtId,
        }
      : null,
  );

  const canRefreshCoverArt = Boolean(item?.coverArtId?.trim());

  useEffect(() => {
    setStarError(null);
    clearAddToPlaylistError();
    setRefreshCoverArtError(null);
  }, [item?.rowId]);

  const toggleStarred = () => {
    if (!item) return;
    setStarError(null);
    const next = !isStarred;
    patchCurrentQueueItemStarred(next);
    void setTrackStarred({
      serverId: item.serverId,
      libraryId: item.libraryId,
      trackId: item.trackId,
      starred: next,
    }).catch((e: unknown) => {
      patchCurrentQueueItemStarred(!next);
      setStarError(
        e instanceof Error ? e.message : t("player.favorite.couldNotUpdate"),
      );
    });
  };

  const refreshCoverArt = () => {
    if (!item?.coverArtId?.trim()) return;
    const coverArtId = item.coverArtId.trim();
    const scope = playerQueueItemArtworkScope(item);
    setRefreshCoverArtError(null);
    setRefreshCoverArtBusy(true);
    void (async () => {
      try {
        const api = await getApiForServer(item.serverId);
        if (!api) {
          throw new Error(t("servers.error.noSession", { url: item.serverUrl }));
        }
        const idsToTry = resolveCoverArtIdsToTryForQueueItem(item, {
          slices,
          albumCatalogRows,
        });
        const baseSources = buildCoverArtSources({
          libraryCache: host.libraryCache,
          serverUrl: item.serverUrl,
          username: item.username,
          libraryId: item.libraryId,
          scope,
          api,
        });
        const resolved = await refetchCoverArtFromNetwork(idsToTry, {
          fetchNetwork: baseSources.fetchNetwork,
          persistNetwork: async (_tryId, row) => {
            await host.libraryCache.putArtworkBlob(scope, {
              coverArtId,
              data: row.data,
              mimeType: row.mimeType,
            });
          },
        });
        if (resolved.kind !== "network_fetch") {
          throw new Error(t("player.coverArt.couldNotRefresh"));
        }
        notifyArtworkCached(artworkVersionKey(coverArtId, scope));
        try {
          await syncCurrentTrackNowPlayingArtwork();
        } catch {
          // Cache refresh succeeded; lock-screen artwork sync is best-effort.
        }
      } catch (e: unknown) {
        setRefreshCoverArtError(
          e instanceof Error ? e.message : t("player.coverArt.couldNotRefresh"),
        );
      } finally {
        setRefreshCoverArtBusy(false);
      }
    })();
  };

  return {
    isStarred,
    starError,
    clearStarError: () => setStarError(null),
    toggleStarred,
    addToPlaylistOpen,
    setAddToPlaylistOpen,
    addToPlaylistError,
    clearAddToPlaylistError,
    addToPlaylistBusy,
    canAddToPlaylist,
    playlistsForCurrentTrack,
    addToPlaylist,
    canRefreshCoverArt,
    refreshCoverArtBusy,
    refreshCoverArtError,
    clearRefreshCoverArtError: () => setRefreshCoverArtError(null),
    refreshCoverArt,
  };
}
