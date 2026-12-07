import { useMemo, useState } from "react";
import type { Child } from "subsonic-api";
import { useServerAndLibrary } from "@ui/contexts/ServerAndLibraryContext";
import {
  useAddTrackToPlaylist,
  type AddToPlaylistTrack,
} from "@ui/shared/useAddTrackToPlaylist";
import type { SongItemOfflineScope } from "./useSongItemOfflineActions";

/** Wires the "Add to playlist" menu item for a song row that has a server/library scope. */
export function useSongItemAddToPlaylist(
  track: Child,
  scope: SongItemOfflineScope | undefined,
) {
  const { servers } = useServerAndLibrary();
  const [open, setOpen] = useState(false);
  const serverId = scope?.serverId;
  const libraryId = scope?.libraryId;
  const trackId = String(track.id);
  const server = servers.find((s) => s.id === serverId);
  const addTrack = useMemo((): AddToPlaylistTrack | null => {
    if (!server || serverId == null || libraryId == null) return null;
    return {
      serverId,
      serverUrl: server.serverUrl,
      username: server.username,
      libraryId,
      trackId,
      title: track.title,
      artist: track.artist,
      album: track.album,
      coverArtId: track.coverArt,
    };
  }, [server, serverId, libraryId, trackId, track.title, track.artist, track.album, track.coverArt]);
  const add = useAddTrackToPlaylist(addTrack);
  return {
    ...add,
    open,
    openDialog: () => {
      add.clearError();
      setOpen(true);
    },
    closeDialog: () => setOpen(false),
  };
}
