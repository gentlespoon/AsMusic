import { useState } from "react";
import { useT } from "@asmusic/i18n";
import { libraryCacheScope, localPlaylistTrackRefFromChild } from "@asmusic/core";
import { useLibraryBrowseCache } from "@ui/contexts";
import type { PlaylistCatalogRow } from "@ui/contexts/LibraryBrowseCacheContext";

export type AddToPlaylistTrack = {
  serverId: string;
  serverUrl: string;
  username: string;
  libraryId: string;
  trackId: string;
  title?: string;
  artist?: string;
  album?: string;
  coverArtId?: string;
};

/** Shared "add track to playlist" logic (player full screen and song list menus). */
export function useAddTrackToPlaylist(track: AddToPlaylistTrack | null) {
  const t = useT();
  const { playlistCatalogRows, addTrackToPlaylist, addTrackToLocalPlaylist } =
    useLibraryBrowseCache();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const serverPlaylists = track
    ? playlistCatalogRows.filter(
        (r) => r.kind === "server" && r.serverId === track.serverId,
      )
    : [];
  const localPlaylists = playlistCatalogRows.filter((r) => r.kind === "local");
  const playlists = [...localPlaylists, ...serverPlaylists];
  const canAdd = playlists.length > 0 && Boolean(track?.serverId && track.trackId);

  const add = (row: PlaylistCatalogRow) => {
    if (!track || !canAdd) return;
    setBusy(true);
    setError(null);
    const task =
      row.kind === "local"
        ? addTrackToLocalPlaylist({
            playlistId: row.playlist.id,
            ref: localPlaylistTrackRefFromChild(
              libraryCacheScope(track.serverUrl, track.username, track.libraryId),
              {
                id: track.trackId,
                isDir: false,
                title: track.title ?? "",
                artist: track.artist,
                album: track.album,
                coverArt: track.coverArtId,
              },
            ),
          })
        : addTrackToPlaylist({
            serverId: track.serverId,
            playlistId: row.playlist.id,
            trackId: track.trackId,
          });
    void task
      .catch((e: unknown) => {
        setError(
          e instanceof Error ? e.message : t("player.addToPlaylist.couldNotAdd"),
        );
      })
      .finally(() => setBusy(false));
  };

  return {
    playlists,
    canAdd,
    busy,
    error,
    clearError: () => setError(null),
    add,
  };
}
